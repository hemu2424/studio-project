export type EmailMessage = { to: string; subject: string; html: string; key: string };
export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}
