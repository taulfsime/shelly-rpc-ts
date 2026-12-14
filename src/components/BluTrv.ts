import { shelly_component_id_t } from '../ShellyComponents.js';
import {
  shelly_bthomedevice_status_t,
  shelly_bthomedevice_config_t,
} from './BTHomeComponents/BTHomeDevice.js';
import { shelly_bthomesensor_key_t } from './BTHomeComponents/BTHomeSensor.js';
import { optional_recursive_t } from './helpers.js';

export type shelly_blutrv_type_t = 'blutrv';
export type shelly_blutrv_key_t =
  `${shelly_blutrv_type_t}:${shelly_component_id_t}`;

export type shelly_blutrv_status_t = shelly_bthomedevice_status_t & {
  target_C: number;
  current_C: number;
  pos: number;
  errors: string[];
  paired: boolean;
  rpc: boolean;
  rsv: number;
};

export type shelly_blutrv_config_t = shelly_bthomedevice_config_t & {
  trv: string;
  temp_sensors: shelly_bthomesensor_key_t[];
  dw_sensors: shelly_bthomesensor_key_t[];
};

// the TRV's own components, as the gateway caches them (BluTrv.GetRemote*)
export type shelly_blutrv_remote_flag_t =
  | 'floor_heating'
  | 'accel'
  | 'auto_calibrate'
  | 'anticlog'
  | 'power_save'
  | 'silent_mode'
  | 'force_close';

export type shelly_blutrv_remote_trv_config_t = {
  id: shelly_component_id_t;
  enable: boolean; // automatic temperature control; off: set by position
  override_enable: boolean; // an open window sets the override target
  min_valve_position: number;
  default_boost_duration: number; // seconds
  default_override_duration: number; // seconds, 2147483647 for no end
  default_override_target_C: number;
  max_compensation_C: number;
  min_target_C: number;
  max_target_C: number;
  flags: shelly_blutrv_remote_flag_t[]; // only the ones on
};

export type shelly_blutrv_remote_config_t = {
  sys: {
    device: {
      name: string;
    };
    location: {
      lat: number;
      lon: number;
    };
    ui: {
      lock: boolean;
      t_units: 'C' | 'F';
      flip: boolean;
      brightness: number; // 1-7
    };
    ble: {
      interval_ms: number;
      beacon_count: number;
    };
    time_sync?: {
      interval_h: number;
    };
    cfg_rev: number;
  };
  'temperature:0': {
    id: shelly_component_id_t;
    offset_C: number;
  };
  'trv:0': shelly_blutrv_remote_trv_config_t;
};

// started_at: unix time on the TRV's clock; no duration: no end
type shelly_blutrv_remote_timed_t = {
  started_at: number;
  duration?: number;
};

export type shelly_blutrv_remote_trv_status_t = {
  id: shelly_component_id_t;
  pos: number;
  steps: number;
  current_C: number;
  target_C: number;
  boost?: shelly_blutrv_remote_timed_t;
  override?: shelly_blutrv_remote_timed_t;
  schedule_rev: number;
  num_schedules?: number;
  errors?: (
    | 'not_calibrated'
    | 'not_mounted'
    | 'battery_low'
    | 'ext_temp_missing'
    | 'time_not_set'
  )[];
};

export type shelly_blutrv_remote_status_t = {
  sys: {
    time: string | null;
    unixtime: number;
    offset: number;
    uptime: number;
    ram_size: number;
    ram_free: number;
    largest_block?: number;
    cfg_rev: number;
    state_rev: number;
  };
  'temperature:0': {
    id: shelly_component_id_t;
    tC: number;
    tF: number;
    errors?: string[];
  };
  'trv:0': shelly_blutrv_remote_trv_status_t;
};

export type shelly_blutrv_remote_device_info_t = {
  id: string;
  mac: string;
  fw_id: string;
  bl_ver: number;
  app: string;
  model: string;
  batch: string;
  ver: string;
  hw_id: string | number;
};

// v: the TRV's state version, -1 and the data null before the first sync
type shelly_blutrv_remote_t<K extends string, T> = {
  v: number;
  ts: number;
} & {
  [k in K]: T | null;
};

export type shelly_blutrv_rpc_method_map_t = {
  'BluTrv.GetStatus': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_blutrv_status_t;
  };
  'BluTrv.SetConfig': {
    params: {
      id: shelly_component_id_t;
      config: optional_recursive_t<shelly_blutrv_config_t>;
    };
    result: {
      restart_required: boolean;
    };
  };
  'BluTrv.GetConfig': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_blutrv_config_t;
  };
  'BluTrv.Delete': {
    params: {
      id: shelly_component_id_t;
    };
    result: null;
  };
  'BluTrv.UpdateFirmware': {
    params: {
      id: shelly_component_id_t;
      bootloader?: boolean;
      url?: string;
    };
    result: null;
  };
  // the id only on older firmware
  'BluTrv.CheckForUpdates': {
    params?: {
      id?: shelly_component_id_t;
    };
    result: {
      fw_id: string;
    };
  };
  'BluTrv.GetRemoteStatus': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_blutrv_remote_t<'status', shelly_blutrv_remote_status_t>;
  };
  'BluTrv.GetRemoteConfig': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_blutrv_remote_t<'config', shelly_blutrv_remote_config_t>;
  };
  'BluTrv.GetRemoteDeviceInfo': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_blutrv_remote_t<
      'device_info',
      shelly_blutrv_remote_device_info_t
    >;
  };
  //XXX:
  'BluTrv.Call': {
    params: {
      id: shelly_component_id_t;
      method: string;
      params?: unknown;
    };
    result: unknown;
  };
};

export type shelly_blutrv_webhook_event_t =
  | 'blutrv.temperature_change'
  | 'blutrv.position_change';
