import axios, { AxiosRequestTransformer } from 'axios';
import { AsaasOptions } from '../types/AsaasTypes';
import { serializeDates } from '../utils/serialize-dates';
import { CustomersAPI } from './Customers';
import { InstallmentsAPI } from './Installments';
import { PaymentsAPI } from './Payments';
import { SubscriptionsAPI } from './Subscriptions';
import { WebhooksAPI } from './Webhooks';
import { PixTransactionsAPI } from './PixTransactions';
import { PixQrCodesAPI } from './PixQrCodes';
import { InvoicesAPI } from './Invoices';
import { BillAPI } from './Bill';
import { TransfersAPI } from './Transfers';
import { MyAccountAPI } from './MyAccount';
import { AccountsAPI } from './Accounts';
import { CheckoutsAPI } from './Checkouts';
import { PixAutomaticAPI } from './PixAutomatic';
import { PixAddressKeysAPI } from './PixAddressKeys';
import { CreditCardsAPI } from './CreditCards';
import { PaymentLinksAPI } from './PaymentLinks';
import { FinanceAPI } from './Finance';

export class AsaasClient {
  public customers: CustomersAPI;
  public payments: PaymentsAPI;
  public installments: InstallmentsAPI;
  public subscriptions: SubscriptionsAPI;
  public webhooks: WebhooksAPI;
  public pixTransactions: PixTransactionsAPI;
  public pixQrCodes: PixQrCodesAPI;
  public invoices: InvoicesAPI;
  public bill: BillAPI;
  public transfers: TransfersAPI;
  public myAccount: MyAccountAPI;
  public accounts: AccountsAPI;
  public checkouts: CheckoutsAPI;
  public pixAutomatic: PixAutomaticAPI;
  public pixAddressKeys: PixAddressKeysAPI;
  public creditCards: CreditCardsAPI;
  public paymentLinks: PaymentLinksAPI;
  public finance: FinanceAPI;

  constructor(private apiKey: string, options: AsaasOptions = {}) {
    const apiClient = axios.create({
      baseURL: this.getUrl(options),
      headers: {
        common: {
          'User-Agent': options.userAgent ?? 'npm/asaas',
          access_token: this.apiKey,
        },
      },
      transformRequest: ([serializeDates] as AxiosRequestTransformer[]).concat(
        // Opcional: quem simula o axios em testes nem sempre define `defaults`.
        axios.defaults?.transformRequest ?? [],
      ),
    });

    const printError =
      options.printError !== undefined ? options.printError : true;
    const apiOptions = { printError };

    this.customers = new CustomersAPI(apiClient, apiOptions);
    this.payments = new PaymentsAPI(apiClient, apiOptions);
    this.installments = new InstallmentsAPI(apiClient, apiOptions);
    this.subscriptions = new SubscriptionsAPI(apiClient, apiOptions);
    this.webhooks = new WebhooksAPI(apiClient, apiOptions);
    this.pixTransactions = new PixTransactionsAPI(apiClient, apiOptions);
    this.pixQrCodes = new PixQrCodesAPI(apiClient, apiOptions);
    this.invoices = new InvoicesAPI(apiClient, apiOptions);
    this.bill = new BillAPI(apiClient, apiOptions);
    this.transfers = new TransfersAPI(apiClient, apiOptions);
    this.myAccount = new MyAccountAPI(apiClient, apiOptions);
    this.accounts = new AccountsAPI(apiClient, apiOptions);
    this.checkouts = new CheckoutsAPI(apiClient, apiOptions);
    this.pixAutomatic = new PixAutomaticAPI(apiClient, apiOptions);
    this.pixAddressKeys = new PixAddressKeysAPI(apiClient, apiOptions);
    this.creditCards = new CreditCardsAPI(apiClient, apiOptions);
    this.paymentLinks = new PaymentLinksAPI(apiClient, apiOptions);
    this.finance = new FinanceAPI(apiClient, apiOptions);
  }

  getUrl(options: AsaasOptions = {}) {
    if (options.sandbox) {
      return options.sandboxUrl || 'https://api-sandbox.asaas.com/v3';
    }
    return options.baseUrl || 'https://api.asaas.com/v3';
  }
}
