import { prisma } from '../lib/prisma.js';

/**
 * Returns paginated list of users for a tenant. Optionally filtered by role.
 */
export const getUsersService = async ({ tenantId, page, limit, role }) => {
  const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(parseInt(limit, 10) || 10, 100);
  const skip = (pageNumber - 1) * pageSize;

  const where = { tenantId, deletedAt: null };

  if (role) {
    where.roles = { some: { role: { name: role.toUpperCase() } } };
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isActive: true,
        createdAt: true,
        roles: { select: { role: { select: { name: true } } } }
      }
    }),
    prisma.user.count({ where })
  ]);

  const formatted = users.map((u) => ({
    ...u,
    roles: u.roles.map((r) => r.role.name)
  }));

  return { page: pageNumber, limit: pageSize, total, totalPages: Math.ceil(total / pageSize), users: formatted };
};

/**
 * Returns a single user by ID, scoped to tenant.
 */
export const getUserByIdService = async ({ id, tenantId }) => {
  const user = await prisma.user.findFirst({
    where: { id, tenantId, deletedAt: null },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      roles: { select: { role: { select: { name: true } } } },
      enrollments: {
        where: { deletedAt: null },
        include: { course: { select: { id: true, title: true, isPublished: true } } }
      }
    }
  });

  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  return { ...user, roles: user.roles.map((r) => r.role.name) };
};

/**
 * Updates a user's profile. Email uniqueness is enforced within the tenant.
 */
export const updateUserService = async ({ id, tenantId, requesterId, requesterRoles, data }) => {
  const isSelf = id === requesterId;
  const isAdmin = requesterRoles.includes('ADMIN');

  if (!isSelf && !isAdmin) {
    const err = new Error('Forbidden: you can only update your own profile');
    err.status = 403;
    throw err;
  }

  const existing = await prisma.user.findFirst({ where: { id, tenantId, deletedAt: null } });
  if (!existing) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  if (data.email) {
    const normalizedEmail = data.email.toLowerCase().trim();
    const conflict = await prisma.user.findFirst({
      where: { email: normalizedEmail, tenantId, id: { not: id }, deletedAt: null }
    });
    if (conflict) {
      const err = new Error('Email already in use by another user in this tenant');
      err.status = 409;
      throw err;
    }
    data.email = normalizedEmail;
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(data.firstName !== undefined && { firstName: data.firstName }),
      ...(data.lastName !== undefined && { lastName: data.lastName }),
      ...(data.email !== undefined && { email: data.email }),
      ...(isAdmin && data.isActive !== undefined && { isActive: data.isActive })
    },
    select: {
      id: true, firstName: true, lastName: true, email: true, isActive: true, updatedAt: true
    }
  });

  return updated;
};

/**
 * Soft-deletes (deactivates) a user. ADMIN only.
 */
export const deleteUserService = async ({ id, tenantId, requesterId }) => {
  if (id === requesterId) {
    const err = new Error('You cannot delete your own account');
    err.status = 400;
    throw err;
  }

  const existing = await prisma.user.findFirst({ where: { id, tenantId, deletedAt: null } });
  if (!existing) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  return prisma.user.update({
    where: { id },
    data: { isActive: false, deletedAt: new Date() }
  });
};
