import { shelly_component_id_t } from '../ShellyComponents.js';
import {
  shelly_output_component_status_source_t,
  shelly_output_component_status_counter_t,
} from './common.js';
import { optional_recursive_t } from './helpers.js';

type shelly_switch_status_errors_t =
  | 'overtemp'
  | 'overpower'
  | 'overvoltage'
  | 'undervoltage';

type shelly_switch_counter_type_t =
  | 'aenergy'
  | 'ret_aenergy'
  | 'on_time'
  | 'switch_on'
  | 'on_above_thr';

type shelly_switch_set_error_t = {
  code: number;
  message: string;
};

export type shelly_switch_type_t = 'switch';
export type shelly_switch_key_t =
  `${shelly_switch_type_t}:${shelly_component_id_t}`;

export type shelly_switch_status_t = {
  id: shelly_component_id_t;
  source: shelly_output_component_status_source_t;
  tag?: string | null;
  output: boolean;
  timer_started_at?: number;
  timer_duration?: number;
  apower?: number;
  voltage?: number;
  current?: number;
  pf?: number;
  freq?: number;
  aenergy?: shelly_output_component_status_counter_t;
  ret_aenergy?: shelly_output_component_status_counter_t;
  counts?: {
    on_time: number;
    on_time_rst_ts: number;
    switch_on: number;
    switch_on_rst_ts: number;
    on_above_thr: number;
    on_above_thr_rst_ts: number;
  };
  temperature?: {
    tC: null | number;
    tF: null | number;
  };
  errors?: shelly_switch_status_errors_t[];
};

export type shelly_switch_config_t = {
  id: shelly_component_id_t;
  name: string | null;
  in_mode: 'momentary' | 'follow' | 'flip' | 'detached' | 'cycle' | 'activate';
  in_locked: boolean;
  initial_state: 'off' | 'on' | 'restore_last' | 'match_input';
  auto_on: boolean;
  auto_on_delay: number;
  auto_off: boolean;
  auto_off_delay: number;
  power_restore_delay_enable?: boolean; // waits before the power-on state
  power_restore_delay?: number; // seconds
  autorecover_voltage_errors: boolean;
  input_id?: shelly_component_id_t; // an existing input; setting it needs a restart
  power_limit?: number;
  voltage_limit?: number;
  undervoltage_limit?: number;
  current_limit?: number;
  reverse?: boolean;
  counts?: {
    enable: boolean;
    power_thr: number;
  };
};

export type shelly_switch_rpc_method_map_t = {
  'Switch.GetStatus': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_switch_status_t;
  };
  'Switch.SetConfig': {
    params: {
      id: shelly_component_id_t;
      config: optional_recursive_t<
        Omit<shelly_switch_config_t, 'power_restore_delay'>
      > & {
        power_restore_delay?: number | null; // null restores the default
      };
    };
    result: {
      restart_required: boolean;
    };
  };
  'Switch.GetConfig': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_switch_config_t;
  };
  'Switch.Set': {
    params: {
      id: shelly_component_id_t;
      on: boolean;
      toggle_after?: number;
      tag?: string | null;
    };
    result: {
      was_on: boolean;
    };
  };
  'Switch.Toggle': {
    params: {
      id: shelly_component_id_t;
      tag?: string | null;
    };
    result: {
      was_on: boolean;
    };
  };
  'Switch.SetAll': {
    params: {
      on: boolean;
      toggle_after?: number;
      tag?: string | null;
    };
    result: null | {
      results: (null | shelly_switch_set_error_t)[];
    };
  };
  'Switch.SetMany': {
    params: {
      ids: shelly_component_id_t[];
      on: boolean;
      toggle_after?: number;
      tag?: string | null;
    };
    result: {
      results: (null | shelly_switch_set_error_t)[];
    };
  };
  'Switch.ResetCounters': {
    params: {
      id: shelly_component_id_t;
      type?: shelly_switch_counter_type_t[];
    };
    result: Partial<
      Record<
        shelly_switch_counter_type_t,
        {
          total: number;
        }
      >
    >;
  };
};

export type shelly_switch_webhook_event_t =
  | 'switch.on'
  | 'switch.off'
  | 'switch.active_power_change'
  | 'switch.active_power_measurement';
