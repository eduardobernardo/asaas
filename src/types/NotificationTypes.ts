import { IAsaasPagination } from './AsaasTypes';
import { AsaasSchemas, WithId } from './Schemas';

export type INotificationResponse = WithId<
  AsaasSchemas['NotificationGetResponseDTO']
>;

export type IListNotificationsResponse =
  IAsaasPagination<INotificationResponse>;

export type IUpdateNotificationParams =
  AsaasSchemas['NotificationUpdateRequestDTO'];

export type IUpdateNotificationsParams =
  AsaasSchemas['NotificationBatchUpdateRequestDTO'];

export interface IUpdateNotificationsResponse {
  notifications: INotificationResponse[];
}
