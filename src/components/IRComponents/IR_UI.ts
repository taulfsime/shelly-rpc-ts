export type shelly_ir_ui_type_t = 'ir_ui';
export type shelly_ir_ui_key_t = shelly_ir_ui_type_t;

export type shelly_ir_ui_indication_key_t =
  | 'learning_started'
  | 'code_saved'
  | 'learning_timeout'
  | 'learning_stopped'
  | 'code_emitted';

export type shelly_ir_ui_indication_t = {
  enable: boolean;
  brightness: number; // 1-100
  rgb: [number, number, number]; // 0-255 each
};

export type shelly_ir_ui_status_t = {};

export type shelly_ir_ui_config_t = {
  indications: Record<shelly_ir_ui_indication_key_t, shelly_ir_ui_indication_t>;
};

export type shelly_ir_ui_rpc_method_map_t = {
  'IR_UI.GetStatus': {
    params?: {};
    result: shelly_ir_ui_status_t;
  };
  'IR_UI.GetConfig': {
    params?: {};
    result: shelly_ir_ui_config_t;
  };
  // null puts the defaults back: of all, one indication or one field
  'IR_UI.SetConfig': {
    params: {
      config: {
        indications?:
          | {
              [K in shelly_ir_ui_indication_key_t]?:
                | {
                    [F in keyof shelly_ir_ui_indication_t]?:
                      | shelly_ir_ui_indication_t[F]
                      | null;
                  }
                | null;
            }
          | null;
      };
    };
    result: {
      restart_required: boolean;
    };
  };
};
