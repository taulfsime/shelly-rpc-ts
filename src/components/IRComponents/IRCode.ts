import { shelly_component_id_t } from '../../ShellyComponents.js';
import { optional_recursive_t } from '../helpers.js';
import { shelly_ir_timings_t } from './IR.js';
import { shelly_irdevice_key_t } from './IRDevice.js';

export type shelly_ircode_type_t = 'ircode';
export type shelly_ircode_key_t =
  `${shelly_ircode_type_t}:${shelly_component_id_t}`;

export type shelly_ircode_config_t = {
  id: shelly_component_id_t;
  name: string;
  function: string | null; // free-form: "power_on"
  device_id: shelly_component_id_t; // the irdevice it belongs to
  freq: number; // Hz, 20000-60000
  timings: shelly_ir_timings_t;
};

export type shelly_ircode_status_t = {
  id: shelly_component_id_t;
  uid?: string | null; // null for codes stored by older firmware
  symbols: number;
};

type shelly_ircode_event_base_t = {
  component: shelly_ircode_key_t;
  id: shelly_component_id_t;
  function: string | null;
  owner: shelly_irdevice_key_t | null;
  owner_type: string | null; // the irdevice's type
  ts: number;
};

// after the last send
export type shelly_ircode_emit_event_t = shelly_ircode_event_base_t & {
  event: 'emit';
  sends: number;
};

export type shelly_ircode_receive_event_t = shelly_ircode_event_base_t & {
  event: 'receive';
  hold: boolean;
};

export type shelly_ircode_rpc_method_map_t = {
  'IRCode.GetStatus': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_ircode_status_t;
  };
  'IRCode.SetConfig': {
    params: {
      id: shelly_component_id_t;
      config: optional_recursive_t<Omit<shelly_ircode_config_t, 'id'>>;
    };
    result: {
      restart_required: boolean;
    };
  };
  'IRCode.GetConfig': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_ircode_config_t;
  };
  'IRCode.Emit': {
    params: {
      id: shelly_component_id_t;
      sends?: number; // 1-10, default 1
      after?: number; // seconds before each send, 0-10, default 0.15
    };
    result: null;
  };
};

export type shelly_ircode_webhook_event_t = 'ircode.emit' | 'ircode.receive';
