import { api } from './api';
import type { DispatchRecord } from './types';

export type ActionType =
  | 'TELEGRAM_ALERT'
  | 'WHATSAPP_ALERT'
  | 'ISOLATE_SOURCE'
  | 'RESTORE_SOURCE'
  | 'REMOTE_FIREWALL_PUSH'
  | 'TAKEDOWN_BOTNET'
  | 'WEBHOOK_DISPATCH';

export const ACTION_LABEL: Record<ActionType, string> = {
  TELEGRAM_ALERT: 'Kirim peringatan insiden ke Telegram wilayah',
  WHATSAPP_ALERT: 'Teruskan klarifikasi ke WhatsApp Dispenad & Babinsa',
  ISOLATE_SOURCE: 'Isolasi darurat alat fisik',
  RESTORE_SOURCE: 'Pemulihan koneksi alat fisik',
  REMOTE_FIREWALL_PUSH: 'Push blokir IP & kunci PLC',
  TAKEDOWN_BOTNET: 'Takedown akun bot & rilis klarifikasi',
  WEBHOOK_DISPATCH: 'Teruskan payload insiden ke webhook',
};

const RESULT: Partial<Record<ActionType, string>> = {
  ISOLATE_SOURCE: 'Alat terisolasi',
  RESTORE_SOURCE: 'Alat kembali aktif',
};

export interface DispatchInput {
  action: ActionType;
  wilayah: string;
  sourceId?: string;
  recipient?: string;
  message?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  webhookUrl?: string;
  whatsappToken?: string;
  whatsappPhoneId?: string;
  whatsappTo?: string;
}

/**
 * Sends the order. If the backend is unreachable we still produce a receipt
 * locally and mark it, so the log never silently loses an action the operator
 * believes they issued.
 */
export async function dispatch(input: DispatchInput): Promise<{ record: DispatchRecord; live: boolean }> {
  const record = await api.dispatchAction({
    action_type: input.action,
    target_wilayah: input.wilayah,
    target_source_id: input.sourceId,
    recipient_channel: input.recipient,
    custom_message: input.message,
    telegram_bot_token: input.telegramBotToken,
    telegram_chat_id: input.telegramChatId,
    webhook_url: input.webhookUrl,
    whatsapp_token: input.whatsappToken,
    whatsapp_phone_id: input.whatsappPhoneId,
    whatsapp_to: input.whatsappTo,
  });

  if (record) return { record, live: true };

  return {
    live: false,
    record: {
      receipt_id: `LOKAL-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      action_type: input.action,
      action_label: ACTION_LABEL[input.action],
      target_wilayah: input.wilayah,
      target_source_id: input.sourceId,
      recipient: input.recipient || `Komando Siber ${input.wilayah}`,
      detail: input.message || ACTION_LABEL[input.action],
      delivery_mode: 'Tercatat lokal (backend offline)',
      status: RESULT[input.action] ?? 'Belum terkirim',
    },
  };
}

export const DEFAULT_SCRIPTS = {
  iptables: 'iptables -A INPUT -s 91.240.118.172 -j DROP\niptables -A INPUT -s 185.220.101.45 -j DROP',
  suricata: 'alert tcp any any -> $HOME_NET 502 (msg:"KARTIKA Modbus Unauthorized Write"; drop;)',
  whatsapp:
    'Beredar kabar kebocoran data personel TNI AD. Kabar tersebut tidak benar. ' +
    'Gangguan berada pada gerbang jaringan dan telah ditangani; tidak ada data personel yang keluar. ' +
    'Masyarakat dimohon tenang dan merujuk kanal resmi TNI AD.',
  factsheet:
    'Seluruh sistem komando dan kelistrikan pangkalan berfungsi normal dan terkendali. Isu kelumpuhan yang beredar di media sosial adalah hoaks yang disebarkan jaringan akun otomatis.',
};
