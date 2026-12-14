import { shelly_component_id_t } from '../../ShellyComponents.js';
import { optional_recursive_t } from '../helpers.js';

export type shelly_ir_type_t = 'ir';
export type shelly_ir_key_t = shelly_ir_type_t;

export type shelly_ir_config_t = {
  raw_receive: boolean; // a raw_receive event for every signal received, not while learning
};

export type shelly_ir_status_t = {};

// signed µs: + carrier on, - off; 1-1024 of them
export type shelly_ir_timings_t = number[];

export type shelly_ir_raw_receive_event_t = {
  component: shelly_ir_key_t;
  event: 'raw_receive';
  timings: shelly_ir_timings_t;
  ts: number;
};

export type shelly_ir_rpc_method_map_t = {
  'IR.GetStatus': {
    params?: {};
    result: shelly_ir_status_t;
  };
  'IR.SetConfig': {
    params: {
      config: optional_recursive_t<shelly_ir_config_t>;
    };
    result: {
      restart_required: boolean;
    };
  };
  'IR.GetConfig': {
    params?: {};
    result: shelly_ir_config_t;
  };
  'IR.AddDevice': {
    params: {
      config: {
        name: string;
        type?: string | null;
        model?: string | null;
      };
      id?: shelly_component_id_t; // 200-299
    };
    result: {
      id: shelly_component_id_t;
    };
  };
  // deletes its codes too
  'IR.DeleteDevice': {
    params: {
      id: shelly_component_id_t;
    };
    result: {};
  };
  'IR.EmitRaw': {
    params: {
      timings: shelly_ir_timings_t;
      freq?: number; // Hz, 20000-60000, default 38000
      sends?: number; // 1-10, default 1
    };
    result: null;
  };
};
