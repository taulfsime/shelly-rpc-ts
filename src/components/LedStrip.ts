import { shelly_component_id_t } from '../ShellyComponents.js';

type shelly_ledstrip_rgb_t = [number, number, number]; // 0-255 each

// a built-in effect, or an effect script as `script:<id>`
export type shelly_ledstrip_effect_t = string;

export type shelly_ledstrip_type_t = 'ledstrip';
export type shelly_ledstrip_key_t =
  `${shelly_ledstrip_type_t}:${shelly_component_id_t}`;

// the controls an effect takes, besides on and brightness
export type shelly_ledstrip_control_t =
  | 'rgb'
  | 'bg_rgb'
  | 'palette'
  | 'intensity'
  | 'speed'
  | 'reverse'
  | 'audio';

export type shelly_ledstrip_effect_info_t = {
  key: shelly_ledstrip_effect_t;
  name: string;
  description?: string; // always for a built-in effect
  controls?: shelly_ledstrip_control_t[];
};

// colors: "#RRGGBB"; a generative palette has them only when given an rgb or id
export type shelly_ledstrip_palette_info_t = {
  key: string;
  name: string;
  colors?: string[];
  controls?: ['rgb'];
};

export type shelly_ledstrip_status_t = {
  id: shelly_component_id_t;
  on: boolean;
  brightness: number; // whole, rounded up
  effect: shelly_ledstrip_effect_t;
  // only the controls the effect takes
  rgb?: shelly_ledstrip_rgb_t;
  bg_rgb?: shelly_ledstrip_rgb_t;
  palette?: string;
  speed?: number;
  intensity?: number;
  reverse?: boolean;
  // only with an audio analyser
  audio_gain?: number;
  audio_norm?: boolean;
  // what the build fixes
  flags?: ('fix_order' | 'fix_proto' | 'fix_leds' | 'fix_modules')[];
  errors?: ('overtemp' | 'overcurrent')[];
};

export type shelly_ledstrip_config_t = {
  id: shelly_component_id_t;
  name: string | null;
  initial_state:
    | 0 // off
    | 1 // on
    | 2 // restore last
    | 3; // toggle
  // num_leds, num_modules, protocol, color_order: only where the build doesn't fix them
  num_leds?: number;
  num_modules?: number;
  protocol?: 'ws2812' | 'ws2812b' | 'ws2811' | 'sk6812' | 'ws2811w' | 'sk9822'; // sk9822: builds with a clock line
  color_order?: 'default' | 'rgb' | 'grb' | 'brg' | 'rbg' | 'gbr' | 'bgr';
  ddp_port: number;
  effects: shelly_ledstrip_effect_t[]; // the effects it cycles through
};

export type shelly_ledstrip_rpc_method_map_t = {
  'LedStrip.GetStatus': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_ledstrip_status_t;
  };
  'LedStrip.GetConfig': {
    params: {
      id: shelly_component_id_t;
    };
    result: shelly_ledstrip_config_t;
  };
  'LedStrip.SetConfig': {
    params: {
      id: shelly_component_id_t;
      config: Partial<Omit<shelly_ledstrip_config_t, 'id'>>;
    };
    result: {
      restart_required: boolean;
    };
  };
  'LedStrip.Set': {
    params: {
      id: shelly_component_id_t;
      on?: boolean;
      brightness?: number; // 0-100, decimals too
      effect?: shelly_ledstrip_effect_t;
      palette?: string;
      rgb?: shelly_ledstrip_rgb_t | null; // null: unchanged
      bg_rgb?: shelly_ledstrip_rgb_t | null;
      speed?: number;
      intensity?: number;
      reverse?: boolean;
      audio_gain?: number; // 0-100, only with an audio analyser
      audio_norm?: boolean;
    };
    result: null;
  };
  'LedStrip.Toggle': {
    params: {
      id: shelly_component_id_t;
    };
    result: null;
  };
  'LedStrip.AddEffect': {
    params: {
      id: shelly_component_id_t;
      effect: shelly_ledstrip_effect_t;
    };
    result: null;
  };
  'LedStrip.RemoveEffect': {
    params: {
      id: shelly_component_id_t;
      effect: shelly_ledstrip_effect_t;
    };
    result: null;
  };
  'LedStrip.NextEffect': {
    params: {
      id: shelly_component_id_t;
    };
    result: null;
  };
  'LedStrip.ResetEffect': {
    params: {
      id: shelly_component_id_t;
    };
    result: null;
  };
  // paged by size, not by count
  'LedStrip.ListAllEffects': {
    params?: {
      offset?: number;
    };
    result: {
      effects: shelly_ledstrip_effect_info_t[];
      offset: number;
      total: number;
    };
  };
  // without rgb, id fills a generative palette's colors from the strip's color
  'LedStrip.ListAllPalettes': {
    params?: {
      id?: shelly_component_id_t;
      rgb?: shelly_ledstrip_rgb_t;
    };
    result: {
      palettes: shelly_ledstrip_palette_info_t[];
      total: number;
    };
  };
  // only where the build doesn't fix the protocol
  'LedStrip.ListAllProtocols': {
    params?: {};
    result: {
      protocols: NonNullable<shelly_ledstrip_config_t['protocol']>[];
    };
  };
  // only where the build doesn't fix the color order; answers before the test runs
  'LedStrip.TestColors': {
    params: {
      id: shelly_component_id_t;
      color_order: NonNullable<shelly_ledstrip_config_t['color_order']>;
    };
    result: null;
  };
};

export type shelly_ledstrip_webhook_event_t = 'ledstrip.on' | 'ledstrip.off';
