export declare class EmailService {
    private transporter;
    constructor();
    private getUploadLink;
    private isMock;
    sendUploadEmail(email: string, name: string, token: string): Promise<void>;
    sendReminderEmail(email: string, name: string, token: string, occasion: string, daysLeft: number): Promise<void>;
}
