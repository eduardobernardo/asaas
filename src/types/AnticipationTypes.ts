import { IAsaasPagination } from './AsaasTypes';
import { IAsaasFile } from './InputTypes';
import { AsaasQueries, AsaasSchemas, WithId } from './Schemas';

export type ICreateAnticipationParams = Omit<
  AsaasSchemas['AnticipationSaveRequestDTO'],
  'documents'
> & { documents?: IAsaasFile | IAsaasFile[] };

export type IAnticipationResponse = WithId<
  AsaasSchemas['AnticipationGetResponseDTO']
>;

export type IListAnticipationsParams = AsaasQueries['GET /anticipations'];

export type IListAnticipationsResponse =
  IAsaasPagination<IAnticipationResponse>;

export type ISimulateAnticipationParams =
  AsaasSchemas['AnticipationSimulateRequestDTO'];

export type ISimulateAnticipationResponse =
  AsaasSchemas['AnticipationSimulateResponseDTO'];

export type IAnticipationLimitsResponse =
  AsaasSchemas['AnticipationLimitsResponseDTO'];

/** Antecipação automática de cobranças no cartão. */
export type IAnticipationConfig =
  AsaasSchemas['AnticipationConfigurationUpdateRequestDTO'];
