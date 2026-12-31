import { apiPath } from '../http/api-path';
import {
  INotificationResponse,
  IUpdateNotificationParams,
  IUpdateNotificationsParams,
  IUpdateNotificationsResponse,
} from '../types/NotificationTypes';
import { BaseAPI } from './BaseAPI';

export class NotificationsAPI extends BaseAPI {
  /** As notificações de um cliente vêm de `customers.getNotifications`. */
  async updateById(
    id: string,
    params: IUpdateNotificationParams,
  ): Promise<INotificationResponse> {
    return this.request(
      'Erro ao atualizar a notificação:',
      'PUT',
      apiPath`/notifications/${id}`,
      { body: params },
    );
  }

  async updateBatch(
    params: IUpdateNotificationsParams,
  ): Promise<IUpdateNotificationsResponse> {
    return this.request(
      'Erro ao atualizar as notificações:',
      'PUT',
      '/notifications/batch',
      { body: params },
    );
  }
}
