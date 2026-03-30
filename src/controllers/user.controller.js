import {
  getUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService
} from '../services/user.service.js';

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await getUserByIdService({ id: req.user.id, tenantId: req.user.tenantId });
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, role } = req.query;
    const data = await getUsersService({ tenantId: req.user.tenantId, page, limit, role });
    res.status(200).json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await getUserByIdService({ id: req.params.id, tenantId: req.user.tenantId });
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await updateUserService({
      id: req.params.id,
      tenantId: req.user.tenantId,
      requesterId: req.user.id,
      requesterRoles: req.user.roles,
      data: req.body
    });
    res.status(200).json({ success: true, message: 'User updated', user });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    await deleteUserService({
      id: req.params.id,
      tenantId: req.user.tenantId,
      requesterId: req.user.id
    });
    res.status(200).json({ success: true, message: 'User deactivated' });
  } catch (error) {
    next(error);
  }
};
