import { at_least_one_prop_t } from './helpers.js';
import { shelly_switch_key_t } from './Switch.js';

type shelly_plugs_ui_leds_mode_t = 'power' | 'switch' | 'off';
type shelly_plugs_ui_controls_mode_t = 'detached' | 'momentary';

// each of red, green and blue 0-100 %
type shelly_plugs_ui_rgb_t = [number, number, number];

export type shelly_plugs_ui_led_t = {
  rgb: shelly_plugs_ui_rgb_t;
  brightness: number; // 0-100
};

// no times: all day
export type shelly_plugs_ui_active_between_t = [] | [string, string];

export type shelly_plugs_ui_night_mode_t = {
  enable: boolean;
  brightness: number;
  active_between: shelly_plugs_ui_active_between_t;
};

export type shelly_plugs_ui_type_t = 'plugs_ui';
export type shelly_plugs_ui_key_t = shelly_plugs_ui_type_t;

export type shelly_plugs_ui_status_t = {};

export type shelly_plugs_ui_config_t = {
  leds: {
    mode: shelly_plugs_ui_leds_mode_t;
    colors: {
      [key: shelly_switch_key_t]: {
        on: shelly_plugs_ui_led_t;
        off: shelly_plugs_ui_led_t;
      };
      power: {
        brightness: number; // in the power mode
      };
    };
    night_mode: shelly_plugs_ui_night_mode_t;
  };
  controls: {
    [key: shelly_switch_key_t]: {
      in_mode: shelly_plugs_ui_controls_mode_t;
    };
  };
};

type shelly_plugs_ui_led_set_t = {
  rgb?: shelly_plugs_ui_rgb_t | null; // null: 0, 0, 0
  brightness?: number;
};

// what SetConfig takes for a config shaped as T: leds, controls or both
export type shelly_plugs_ui_set_config_t<
  T extends shelly_plugs_ui_config_t = shelly_plugs_ui_config_t,
> = {
  leds?: {
    mode?: T['leds']['mode'];
    colors?: {
      [K in keyof T['leds']['colors']]?: K extends 'power'
        ? { brightness?: number }
        : {
            [S in keyof T['leds']['colors'][K]]?: shelly_plugs_ui_led_set_t;
          };
    };
    night_mode?: {
      enable?: boolean;
      brightness?: number;
      active_between?: shelly_plugs_ui_active_between_t | ['', ''] | null;
    };
  };
  controls?: {
    [K in keyof T['controls']]?: {
      in_mode?: shelly_plugs_ui_controls_mode_t;
    };
  };
};

export type shelly_plugs_ui_rpc_method_map_t = {
  'PlugS_UI.GetStatus': {
    params?: {};
    result: shelly_plugs_ui_status_t;
  };
  'PlugS_UI.SetConfig': {
    params: {
      config: at_least_one_prop_t<shelly_plugs_ui_set_config_t>;
      reboot?: boolean; // restarts the device after saving
    };
    result: {
      restart_required: boolean;
    };
  };
  'PlugS_UI.GetConfig': {
    params?: {};
    result: shelly_plugs_ui_config_t;
  };
};
