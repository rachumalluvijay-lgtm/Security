/**
 * @fileoverview SECUREGUARD Enterprise Notification Service
 * Manages notification queues, unread badges, broadcast channels, and alert alerts.
 */

import { EventEmitter } from 'events';
import {
  INotification,
  NotificationCategory,
  NotificationPriority,
  IPaginatedResult,
  IQueryParams
} from '@secureguard/types';
import { db } from '@secureguard/database';
import { createLogger } from '@secureguard/logger';
import { generateUUID, paginateArray } from '@secureguard/utilities';

const logger = createLogger('NotificationService');

export interface CreateNotificationParams {
  recipientId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority?: NotificationPriority;
  actionLink?: string;
  metadata?: Record<string, any>;
}

class NotificationCenter extends EventEmitter {
  public async notify(params: CreateNotificationParams): Promise<INotification> {
    const notification: INotification = {
      id: generateUUID(),
      recipientId: params.recipientId,
      title: params.title,
      message: params.message,
      category: params.category,
      priority: params.priority || NotificationPriority.NORMAL,
      isRead: false,
      actionLink: params.actionLink,
      metadata: params.metadata,
      createdAt: new Date().toISOString()
    };

    db.notifications.create(notification);
    logger.info(`Notification queued for user [${params.recipientId}]: ${params.title}`);

    // Emit live event for WebSocket dispatcher
    this.emit('new_notification', notification);

    return notification;
  }

  public async broadcast(params: Omit<CreateNotificationParams, 'recipientId'>): Promise<void> {
    const allUsers = db.users.all();
    for (const u of allUsers) {
      await this.notify({
        ...params,
        recipientId: u.id
      });
    }
  }

  public getUserNotifications(userId: string, params: IQueryParams): IPaginatedResult<INotification> {
    let list = db.notifications.find({ recipientId: userId });
    
    // Sort descending by creation date
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return paginateArray(list, params.page || 1, params.limit || 20);
  }

  public getUnreadCount(userId: string): number {
    return db.notifications.countDocuments({ recipientId: userId, isRead: false });
  }

  public markAsRead(notificationId: string, userId: string): INotification | null {
    const notif = db.notifications.findById(notificationId);
    if (!notif || notif.recipientId !== userId) return null;
    return db.notifications.findByIdAndUpdate(notificationId, { isRead: true });
  }

  public markAllAsRead(userId: string): number {
    const unread = db.notifications.find({ recipientId: userId, isRead: false });
    for (const n of unread) {
      db.notifications.findByIdAndUpdate(n.id, { isRead: true });
    }
    return unread.length;
  }

  public deleteNotification(notificationId: string, userId: string): boolean {
    const notif = db.notifications.findById(notificationId);
    if (!notif || notif.recipientId !== userId) return false;
    return !!db.notifications.findByIdAndDelete(notificationId);
  }
}

export const notificationService = new NotificationCenter();
export default notificationService;

export * from './webhookEngine';
