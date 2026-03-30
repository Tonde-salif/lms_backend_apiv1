import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { generateSlug } from '../utils/slugify.js';
import { generateToken } from '../utils/generateToken.js';

/**
 * Registers a new tenant with an admin user, FREE subscription, and JWT.
 */
export const registerTenantService = async ({ companyName, firstName, lastName, email, password }) => {
  const result = await prisma.$transaction(async (tx) => {
    let baseSlug = generateSlug(companyName);
    let slug = baseSlug;
    let counter = 1;
    while (await tx.tenant.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${++counter}`;
    }

    const tenant = await tx.tenant.create({ data: { name: companyName, slug } });

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await tx.user.create({
      data: {
        tenantId: tenant.id,
        firstName,
        lastName,
        email: email.toLowerCase().trim(),
        password: hashedPassword
      }
    });

    const adminRole = await tx.role.findUnique({ where: { name: 'ADMIN' } });
    if (!adminRole) throw new Error('ADMIN role not seeded in database');

    await tx.userRole.create({ data: { userId: user.id, roleId: adminRole.id } });

    const freePlan = await tx.plan.findUnique({ where: { name: 'FREE' } });
    if (!freePlan) throw new Error('FREE plan not seeded in database');

    await tx.subscription.create({
      data: { tenantId: tenant.id, planId: freePlan.id, status: 'ACTIVE' }
    });

    return { user, tenant };
  });

  const token = generateToken({
    userId: result.user.id,
    tenantId: result.tenant.id,
    tenant: result.tenant.slug,
    role: 'ADMIN'
  });

  return { token, slug: result.tenant.slug };
};

/**
 * Authenticates a user by slug, email, password, and expected role.
 */
export const loginService = async ({ slug, email, password, expectedRole }) => {
  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    select: { id: true, isActive: true }
  });

  if (!tenant || !tenant.isActive) {
    const err = new Error('Tenant not found or inactive');
    err.status = 404;
    throw err;
  }

  const normalizedEmail = email.toLowerCase().trim();

  const user = await prisma.user.findFirst({
    where: { email: normalizedEmail, tenantId: tenant.id, isActive: true },
    include: { roles: { select: { role: { select: { name: true } } } } }
  });

  if (!user) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const roles = user.roles.map((ur) => ur.role.name.toUpperCase());

  if (expectedRole) {
    const requested = expectedRole.toUpperCase();
    if (!roles.includes(requested)) {
      const err = new Error(`Access denied: user is not a ${requested}`);
      err.status = 403;
      throw err;
    }
  }

  const token = generateToken({
    userId: user.id,
    tenantId: tenant.id,
    tenant: slug,
    role: roles
  });

  return {
    token,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      roles
    }
  };
};

/**
 * Registers a new user under a given tenant with the specified role name.
 */
export const registerUserService = async ({ slug, firstName, lastName, email, password, roleName }) => {
  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    select: { id: true }
  });
  if (!tenant) {
    const err = new Error('Tenant not found');
    err.status = 404;
    throw err;
  }

  const normalizedEmail = email.toLowerCase().trim();

  const existing = await prisma.user.findFirst({
    where: { email: normalizedEmail, tenantId: tenant.id }
  });
  if (existing) {
    const err = new Error('User already exists in this tenant');
    err.status = 409;
    throw err;
  }

  const role = await prisma.role.findUnique({
    where: { name: roleName },
    select: { id: true }
  });
  if (!role) {
    const err = new Error(`${roleName} role not configured`);
    err.status = 500;
    throw err;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        tenantId: tenant.id,
        firstName,
        lastName,
        email: normalizedEmail,
        password: hashedPassword
      }
    });
    await tx.userRole.create({ data: { userId: created.id, roleId: role.id } });
    return created;
  });

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: roleName
  };
};
