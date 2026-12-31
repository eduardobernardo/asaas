import { HttpClient } from '../http/HttpClient';
import { AsaasOptions } from '../types/AsaasTypes';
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
import { AnticipationsAPI } from './Anticipations';
import { ChargebacksAPI } from './Chargebacks';
import { CreditBureauReportsAPI } from './CreditBureauReports';
import { NotificationsAPI } from './Notifications';
import { FinancialTransactionsAPI } from './FinancialTransactions';
import { FiscalInfoAPI } from './FiscalInfo';
import { LeanPaymentsAPI } from './LeanPayments';
import { MobilePhoneRechargesAPI } from './MobilePhoneRecharges';
import { AccountDocumentsAPI } from './AccountDocuments';
import { PaymentDunningsAPI } from './PaymentDunnings';
import { SplitsAPI } from './Splits';
import { PixRecurringAPI } from './PixRecurring';
import { EscrowAPI } from './Escrow';
import { SandboxAPI } from './Sandbox';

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
  public anticipations: AnticipationsAPI;
  public chargebacks: ChargebacksAPI;
  public creditBureauReports: CreditBureauReportsAPI;
  public notifications: NotificationsAPI;
  public financialTransactions: FinancialTransactionsAPI;
  public fiscalInfo: FiscalInfoAPI;
  public leanPayments: LeanPaymentsAPI;
  public mobilePhoneRecharges: MobilePhoneRechargesAPI;
  public accountDocuments: AccountDocumentsAPI;
  public paymentDunnings: PaymentDunningsAPI;
  public splits: SplitsAPI;
  public pixRecurring: PixRecurringAPI;
  public escrow: EscrowAPI;
  public sandbox: SandboxAPI;

  constructor(apiKey: string, options: AsaasOptions = {}) {
    const http = new HttpClient({
      ...options,
      apiKey,
      baseUrl: this.getUrl(options),
    });
    const apiOptions = { printError: options.printError };

    this.customers = new CustomersAPI(http, apiOptions);
    this.payments = new PaymentsAPI(http, apiOptions);
    this.installments = new InstallmentsAPI(http, apiOptions);
    this.subscriptions = new SubscriptionsAPI(http, apiOptions);
    this.webhooks = new WebhooksAPI(http, apiOptions);
    this.pixTransactions = new PixTransactionsAPI(http, apiOptions);
    this.pixQrCodes = new PixQrCodesAPI(http, apiOptions);
    this.invoices = new InvoicesAPI(http, apiOptions);
    this.bill = new BillAPI(http, apiOptions);
    this.transfers = new TransfersAPI(http, apiOptions);
    this.myAccount = new MyAccountAPI(http, apiOptions);
    this.accounts = new AccountsAPI(http, apiOptions);
    this.checkouts = new CheckoutsAPI(http, apiOptions);
    this.pixAutomatic = new PixAutomaticAPI(http, apiOptions);
    this.pixAddressKeys = new PixAddressKeysAPI(http, apiOptions);
    this.creditCards = new CreditCardsAPI(http, apiOptions);
    this.paymentLinks = new PaymentLinksAPI(http, apiOptions);
    this.finance = new FinanceAPI(http, apiOptions);
    this.anticipations = new AnticipationsAPI(http, apiOptions);
    this.chargebacks = new ChargebacksAPI(http, apiOptions);
    this.creditBureauReports = new CreditBureauReportsAPI(http, apiOptions);
    this.notifications = new NotificationsAPI(http, apiOptions);
    this.financialTransactions = new FinancialTransactionsAPI(http, apiOptions);
    this.fiscalInfo = new FiscalInfoAPI(http, apiOptions);
    this.leanPayments = new LeanPaymentsAPI(http, apiOptions);
    this.mobilePhoneRecharges = new MobilePhoneRechargesAPI(http, apiOptions);
    this.accountDocuments = new AccountDocumentsAPI(http, apiOptions);
    this.paymentDunnings = new PaymentDunningsAPI(http, apiOptions);
    this.splits = new SplitsAPI(http, apiOptions);
    this.pixRecurring = new PixRecurringAPI(http, apiOptions);
    this.escrow = new EscrowAPI(http, apiOptions);
    this.sandbox = new SandboxAPI(http, apiOptions);
  }

  getUrl(options: AsaasOptions = {}) {
    if (options.sandbox) {
      return options.sandboxUrl || 'https://api-sandbox.asaas.com/v3';
    }
    return options.baseUrl || 'https://api.asaas.com/v3';
  }
}
