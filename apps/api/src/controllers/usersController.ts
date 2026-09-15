/**
 * @fileoverview SECUREGUARD User Administration Controller
 * User directory, RBAC role assignment, account activation, and lockout management.
 */

import { Response } from 'express';
import { db } from '@secureguard/database';
import { queryParamsSchema } from '@secureguard/validation';
import { hashPassword } from '@secureguard/security';
import { AuditService } from '@secureguard/audit-service';
import { AuditAction, IUser, UserRole, UserStatus } from '@secureguard/types';
import { generateUUID, paginateArray } from '@secureguard/utilities';
import { AuthenticatedRequest } from '../middleware/auth';

export class UsersController {
  public static async getUsers(req: AuthenticatedRequest, res: Response): Promise<void> {
    const params = queryParamsSchema.parse(req.query);
    let items = db.users.all();

    const { role, status, department } = req.query;
    if (role && role !== 'ALL') items = items.filter(u => u.role === role);
    if (status && status !== 'ALL') items = items.filter(u => u.status === status);
    if (department && department !== 'ALL') items = items.filter(u => u.department === department);

    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(u =>
        u.email.toLowerCase().includes(q) ||
        u.firstName.toLowerCase().includes(q) ||
        u.lastName.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.title.toLowerCase().includes(q)
      );
    }

    // Sort
    const sortField = params.sortBy || 'createdAt';
    const isAsc = params.sortOrder === 'asc';
    items.sort((a, b) => {
      const valA = (a as any)[sortField] || '';
      const valB = (b as any)[sortField] || '';
      if (valA < valB) return isAsc ? -1 : 1;
      if (valA > valB) return isAsc ? 1 : -1;
      return 0;
    });

    // Sanitize passwords from output
    const sanitized = items.map(({ passwordHash, twoFactorSecret, ...safe }) => safe);
    const paginated = paginateArray(sanitized, params.page, params.limit);

    res.status(200).json({ success: true, data: paginated, timestamp: new Date().toISOString() });
  }

  public static async getUserById(req: AuthenticatedRequest, res: Response): Promise<void> {
    const user = db.users.findById(String(req.params.id));
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    const { passwordHash, twoFactorSecret, ...safe } = user;
    res.status(200).json({ success: true, data: safe, timestamp: new Date().toISOString() });
  }

  public static async createUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    const { email, password, firstName, lastName, role, department, title, phone } = req.body;

    const existing = db.users.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409).json({ success: false, error: 'User with this email already exists' });
      return;
    }

    const hashedPassword = await hashPassword(password || 'Password@123');

    const newUser: IUser = {
      id: generateUUID(),
      email: email.toLowerCase(),
      passwordHash: hashedPassword,
      firstName,
      lastName,
      role: role || UserRole.VIEWER,
      department: department || 'General Operations',
      title: title || 'Security Specialist',
      phone: phone || '',
      status: UserStatus.ACTIVE,
      twoFactorEnabled: false,
      failedLoginAttempts: 0,
      lockoutUntil: null,
      passwordChangedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.users.create(newUser);

    await AuditService.log({
      userId: req.user!.userId,
      userName: req.user!.email,
      userRole: req.user!.role,
      action: AuditAction.USER_CREATE,
      module: 'USERS',
      targetId: newUser.id,
      description: `Created user account [${newUser.email}] with role [${newUser.role}]`
    });

    const { passwordHash, ...safe } = newUser;
    res.status(201).json({ success: true, data: safe, message: 'User created successfully' });
  }

  public static async updateUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    const existing = db.users.findById(String(req.params.id));
    if (!existing) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    const { password, email, ...updates } = req.body;
    if (password) {
      updates.passwordHash = await hashPassword(password);
      updates.passwordChangedAt = new Date().toISOString();
    }

    const updated = db.users.findByIdAndUpdate(String(req.params.id), updates);

    await AuditService.log({
      userId: req.user!.userId,
      userName: req.user!.email,
      userRole: req.user!.role,
      action: AuditAction.USER_UPDATE,
      module: 'USERS',
      targetId: existing.id,
      description: `Updated profile details for [${existing.email}]`
    });

    const { passwordHash, ...safe } = updated!;
    res.status(200).json({ success: true, data: safe, message: 'User updated successfully' });
  }

  public static async deleteUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    const existing = db.users.findById(String(req.params.id));
    if (!existing) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    db.users.findByIdAndDelete(String(req.params.id));

    await AuditService.log({
      userId: req.user!.userId,
      userName: req.user!.email,
      userRole: req.user!.role,
      action: AuditAction.USER_DELETE,
      module: 'USERS',
      targetId: String(req.params.id),
      description: `Deleted user account [${existing.email}]`
    });

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  }

  public static async toggleLock(req: AuthenticatedRequest, res: Response): Promise<void> {
    const existing = db.users.findById(String(req.params.id));
    if (!existing) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    const isCurrentlyLocked = existing.status === UserStatus.LOCKED || !!existing.lockoutUntil;
    const newStatus = isCurrentlyLocked ? UserStatus.ACTIVE : UserStatus.LOCKED;
    const lockoutUntil = isCurrentlyLocked ? null : new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const updated = db.users.findByIdAndUpdate(String(req.params.id), {
      status: newStatus,
      lockoutUntil,
      failedLoginAttempts: 0
    });

    await AuditService.log({
      userId: req.user!.userId,
      userName: req.user!.email,
      userRole: req.user!.role,
      action: isCurrentlyLocked ? 'USER_UNLOCK' : 'USER_LOCK',
      module: 'USERS',
      targetId: existing.id,
      description: `${isCurrentlyLocked ? 'Unlocked' : 'Locked'} account [${existing.email}]`
    });

    const { passwordHash, ...safe } = updated!;
    res.status(200).json({ success: true, data: safe, message: `Account ${newStatus.toLowerCase()}` });
  }
}

