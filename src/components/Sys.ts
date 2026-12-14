import { shelly_component_key_t } from '../ShellyComponents.js';
import { optional_recursive_t } from './helpers.js';
import { shelly_knx_rev_t } from './KNX.js';
import { shelly_kvs_rev_t } from './KVS.js';
import { shelly_lora_addon_config_type_t } from './LoRa.js';
import { shelly_pro_output_addon_config_type_t } from './ProOutputAddon.js';
import { shelly_schedule_rev_t } from './Schedule.js';
import { shelly_sensor_addon_config_type_t } from './SensorAddon.js';
import {
  shelly_device_location_t,
  shelly_device_mac_t,
  shelly_device_profile_t,
  shelly_device_update_info_t,
  shelly_device_update_stage_t,
} from './Shelly.js';
import { shelly_webhook_rev_t } from './Webhook.js';

type shelly_addon_type_t =
  | shelly_sensor_addon_config_type_t
  | shelly_pro_output_addon_config_type_t
  | shelly_lora_addon_config_type_t
  | null;
type shelly_sys_wakeup_reason_boot_t =
  | 'poweron'
  | 'software_restart'
  | 'deepsleep_wake'
  | 'internal'
  | 'unknown';
type shelly_sys_wakeup_reason_cause_t =
  | 'button'
  | 'usb'
  | 'periodic'
  | 'status_update'
  | 'alarm'
  | 'alarm_test'
  | 'undefined';

export type shelly_sys_type_t = 'sys';
export type shelly_sys_key_t = shelly_sys_type_t;

export type shelly_sys_config_t = {
  device: {
    name: string | null;
    eco_mode: boolean;
    mac: shelly_device_mac_t;
    fw_id: string; //XXX: Make specific type
    profile?: shelly_device_profile_t;
    discoverable: boolean;
    addon_type?: shelly_addon_type_t;
    sys_btn_toggle?: boolean;
    tls_check_cert_validity_time?: boolean; // only without enhanced_security
    enhanced_security: boolean; // can only be turned on; applies after a restart
    // only with BLE control; false: learning starts only by BTHomeControl.StartLearning
    bthomecontrol_input_learn?: boolean;
  };
  location: shelly_device_location_t;
  debug: {
    level: number;
    file_level: string | null;
    mqtt: {
      enable: boolean;
    };
    websocket: {
      enable: boolean;
    };
    udp: {
      addr: string | null; // host:port; null disables it
    };
    file_log?: {
      enable: boolean;
    };
  };
  ui_data: Record<string, unknown>;
  rpc_udp: {
    dst_addr: string | null;
    listen_port: number | null;
  };
  sntp: {
    server: string | null; // null sets the default server
  };
  cfg_rev: number;
};

export type shelly_sys_status_t = {
  mac: shelly_device_mac_t;
  restart_required: boolean;
  time: `${string}:${string}` | null;
  unixtime: number | null;
  last_sync_ts: number | null;
  uptime: number;
  ram_size: number;
  ram_free: number;
  ram_min_free: number;
  fs_size: number;
  fs_free: number;
  cfg_rev: number;
  kvs_rev?: shelly_kvs_rev_t;
  schedule_rev?: shelly_schedule_rev_t;
  webhook_rev: shelly_webhook_rev_t;
  knx_rev?: shelly_knx_rev_t;
  btrelay_rev?: number;
  available_updates: Partial<
    Record<
      shelly_device_update_stage_t,
      Pick<shelly_device_update_info_t, 'version' | 'nsteps'> & {
        svc0?: Pick<NonNullable<shelly_device_update_info_t['svc0']>, 'ver'>;
      }
    >
  >;
  alt?: {
    [key: string]: {
      name: string;
      desc: string;
    } & Partial<
      Record<shelly_device_update_stage_t, shelly_device_update_info_t>
    >;
  };
  wakeup_reason?: {
    boot: shelly_sys_wakeup_reason_boot_t;
    cause: shelly_sys_wakeup_reason_cause_t;
  };
  wakeup_period?: number;
  reset_reason?: number;
  utc_offset: number;
  ch?: shelly_component_key_t[];
  backup?:
    | {
        href: string;
        created: number;
      }
    | {
        error: string;
      }
    | {};
  default_config?: {
    exists: boolean;
    created?: number;
    max_size?: number;
    error?: string | null;
  };
  // while a scan runs; null in the notification that ends it
  discovery?: {
    started_at: number;
    duration: number;
  } | null;
  // while the first setup's window is open; null in the notification that closes it
  provisioning?: {
    stage: 'pending' | 'confirmed';
    started_at: number; // unix time
    started_ut: number; // uptime
    duration: number;
  } | null;
};

export type shelly_sys_discovery_result_t = {
  name?: string;
  host?: string;
  iface?: string;
  ipv4?: string[];
  ipv6?: string[];
  attrs: Record<string, string | number>; // TXT record, all-digit values as numbers
};

export type shelly_sys_discovery_results_event_t = {
  component: shelly_sys_key_t;
  event: 'discovery_results';
  results: shelly_sys_discovery_result_t[];
  ts: number;
};

export type shelly_sys_discovery_done_event_t = {
  component: shelly_sys_key_t;
  event: 'discovery_done';
  result_count: number;
  ts: number;
};

// a dynamic component or a script was added or removed
export type shelly_sys_component_event_t = {
  component: shelly_sys_key_t;
  event: 'component_added' | 'component_removed';
  target: shelly_component_key_t;
  restart_required: boolean;
  ts: number;
  cfg_rev: number;
};

// a firmware update of the device (component sys) or of a component
export type shelly_ota_event_t =
  | {
      component: shelly_component_key_t;
      event: 'ota_begin' | 'ota_success' | 'ota_error';
      msg: string;
      ts: number;
    }
  | {
      component: shelly_component_key_t;
      event: 'ota_progress';
      msg: string;
      progress_percent: number;
      ts: number;
    };

export type shelly_sys_backup_manifest_t = {
  created_at: number;
  fw_ver: string;
  model: string;
  app_name: string;
  device_name: string;
  encrypt: boolean;
};

export type shelly_sys_rpc_method_map_t = {
  'Sys.GetStatus': {
    params?: {};
    result: shelly_sys_status_t;
  };
  'Sys.SetConfig': {
    params: {
      config: optional_recursive_t<shelly_sys_config_t>;
    };
    result: {
      restart_required: boolean;
    };
  };
  'Sys.GetConfig': {
    params?: {};
    result: shelly_sys_config_t;
  };
  'Sys.SetTime': {
    params: {
      unixtime: number;
    };
    result: null;
  };
  'Sys.CreateBackup': {
    params?: {
      encrypt?: boolean;
    };
    result: {
      key?: string;
      restart_required: boolean;
    };
  };
  'Sys.DownloadBackup': {
    params: {
      offset: number;
      len: number;
    };
    result: {
      data: string;
      left: number;
    };
  };
  'Sys.UploadBackup': {
    params: {
      offset: number;
      data: string;
      final?: boolean;
    };
    result: null | {
      manifest: shelly_sys_backup_manifest_t;
    };
  };
  'Sys.RestoreBackup': {
    params: {
      key?: string;
    };
    result: null;
  };
  'Sys.CreateDefaultConfig': {
    params: {
      password: string;
    };
    result: {
      restart_required: boolean;
    };
  };
  'Sys.UploadDefaultConfig': {
    params: {
      password: string;
      offset: number;
      data: string;
      final?: boolean;
    };
    result: null | {
      manifest: shelly_sys_backup_manifest_t;
    };
  };
  'Sys.ApplyDefaultConfig': {
    params: {
      password: string;
      key?: string;
    };
    result: null;
  };
  'Sys.ClearDefaultConfig': {
    params: {
      password: string;
    };
    result: null;
  };
  'Sys.StartDiscovery': {
    params?: {
      duration?: number; // seconds, 5-60, default 10
    };
    result: null;
  };
  'Sys.StopDiscovery': {
    params?: {};
    result: null;
  };
};
