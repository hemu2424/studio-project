import { createHash } from "node:crypto";
import nodemailer from "nodemailer";
import { getSmtpConfig } from "./config";
import type { EmailProvider } from "./types";

export const smtpProvider: EmailProvider = {
  async send(message) {
    const config = getSmtpConfig();
    const transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      requireTLS: !config.secure,
      auth: { user: config.user, pass: config.password },
      tls: { minVersion: "TLSv1.2", servername: config.host },
      connectionTimeout: 15000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
      dnsTimeout: 10000,
      disableFileAccess: true,
      disableUrlAccess: true,
      logger: false,
      debug: false,
    });
    const domain = config.from.split("@")[1];
    const id = createHash("sha256").update(message.key).digest("hex");
    const result = await transport.sendMail({
      from: config.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      messageId: `<${id}@${domain}>`,
    });
    if (!result.accepted.length || result.rejected.length)
      throw new Error("Email was not accepted by the SMTP server.");
  },
};
