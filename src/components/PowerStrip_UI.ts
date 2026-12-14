import { at_least_one_prop_t } from './helpers.js';
import {
  shelly_plugs_ui_config_t,
  shelly_plugs_ui_led_t,
  shelly_plugs_ui_set_config_t,
  shelly_plugs_ui_status_t,
} from './PlugS_UI.js';

export type shelly_powerstrip_ui_type_t = 'powerstrip_ui';
export type shelly_powerstrip_ui_key_t = shelly_powerstrip_ui_type_t;

export type shelly_powerstrip_ui_status_t = shelly_plugs_ui_status_t;

export type shelly_powerstrip_ui_config_t = {
  leds: Omit<shelly_plugs_ui_config_t['leds'], 'colors'> & {
    // switch:0's colors are every output's
    colors: {
      'switch:0': {
        on: shelly_plugs_ui_led_t;
        off: shelly_plugs_ui_led_t;
      };
      power: {
        brightness: number;
      };
    };
  };
  // every output's button
  controls: shelly_plugs_ui_config_t['controls'];
};

export type shelly_powerstrip_ui_rpc_method_map_t = {
  'POWERSTRIP_UI.GetStatus': {
    params?: {};
    result: shelly_powerstrip_ui_status_t;
  };
  'POWERSTRIP_UI.GetConfig': {
    params?: {};
    result: shelly_powerstrip_ui_config_t;
  };
  'POWERSTRIP_UI.SetConfig': {
    params: {
      config: at_least_one_prop_t<
        shelly_plugs_ui_set_config_t<shelly_powerstrip_ui_config_t>
      >;
      reboot?: boolean; // restarts the device after saving
    };
    result: {
      restart_required: boolean;
    };
  };
};
