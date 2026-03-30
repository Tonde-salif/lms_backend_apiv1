import { registerTenantService, loginService, registerUserService } from '../services/auth.service.js';

export const registerTenant = async (req, res, next) => {
  try {
    const { companyName, firstName, lastName, email, password } = req.body;
    const data = await registerTenantService({ companyName, firstName, lastName, email, password });
    res.status(201).json({ success: true, message: 'Tenant registered successfully', ...data });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { slug, role } = req.params;
    const data = await loginService({ slug, email, password, expectedRole: role });
    res.status(200).json({ success: true, message: 'Login successful', ...data });
  } catch (error) {
    next(error);
  }
};

export const registerInstructor = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    const { slug } = req.params;
    const user = await registerUserService({ slug, firstName, lastName, email, password, roleName: 'INSTRUCTOR' });
    res.status(201).json({ success: true, message: 'Instructor registered successfully', instructor: user });
  } catch (error) {
    next(error);
  }
};

export const registerStudent = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    const { slug } = req.params;
    const user = await registerUserService({ slug, firstName, lastName, email, password, roleName: 'STUDENT' });
    res.status(201).json({ success: true, message: 'Student registered successfully', student: user });
  } catch (error) {
    next(error);
  }
};
