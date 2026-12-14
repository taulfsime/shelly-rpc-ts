import { shelly_component_id_t } from '../../ShellyComponents.js';
import { optional_recursive_t } from '../helpers.js';
import { shelly_ir_timings_t } from './IR.js';

export type shelly_irdevice_type_t = 'irdevice';
export type shelly_irdevice_key_t =
  `${shelly_irdevice_type_t}:${shelly_component_id_t}`;

export type shelly_irdevice_config_t = {
  id: shelly_component_id_t;
  name: string;
  type: string | null; // free-form: "tv", "ac"
  model?: string | null; // free-form; missing on older firmware
};

export type shelly_irdevice_status_t = {
  id: shelly_component_id_t;
  uid?: string; // missing on older firmware
  learning?: {
    started_at: number;
    timeout: number;
    name: string;
  } | null;
  // newest first; missing on older firmware
  last_emitted?: {
    id: shelly_component_id_t; // ircode id
    function: string | null;
    ts: number;
  }[];
};

export type shelly_irdevice_code_learned_event_t = {
  component: shelly_irdevice_key_t;
  id: shelly_component_id_t;
  event: 'code_learned';
  code_id: shelly_component_id_t;
  name: string;
  function: string | null;
  ts: number;
};

// also when a learned code couldn't be stored
export type shelly_irdevice_learning_timeout_event_t = {
  component: shelly_irdevice_key_t;
  id: shelly_component_id_t;
  event: 'learning_timeout';
  name: string;
  ts: number;
};

export type shelly_irdevice_rpc_method_map_t = {
  'IRDevice.GetStatus': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_irdevice_status_t;
  };
  'IRDevice.SetConfig': {
    params: {
      id: shelly_component_id_t;
      config: optional_recursive_t<Omit<shelly_irdevice_config_t, 'id'>>;
    };
    result: {
      restart_required: boolean;
    };
  };
  'IRDevice.GetConfig': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_irdevice_config_t;
  };
  'IRDevice.LearnCode': {
    params: {
      id: shelly_component_id_t;
      name: string; // unique in the device
      function?: string | null;
      timeout?: number; // seconds, 1-30, default 15
    };
    result: null;
  };
  'IRDevice.StopLearnCode': {
    params: {
      id: shelly_component_id_t;
    };
    result: null;
  };
  'IRDevice.StoreCode': {
    params: {
      id: shelly_component_id_t;
      name: string;
      function?: string | null;
      timings: shelly_ir_timings_t;
      freq?: number; // Hz, 20000-60000, default 38000
    };
    result: {
      id: shelly_component_id_t; // the new ircode
    };
  };
  'IRDevice.DeleteCode': {
    params: {
      id: shelly_component_id_t;
      name: string;
    };
    result: null;
  };
};
