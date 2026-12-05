import {
  ToggleGroupControl as StableToggleGroupControl,
  ToggleGroupControlOption as StableToggleGroupControlOption,
  __experimentalToggleGroupControl as ExpToggleGroupControl,
  __experimentalToggleGroupControlOption as ExpToggleGroupControlOption,
} from '@wordpress/components';

// ToggleGroupControl was stabilized in newer WP versions; fall back to the
// experimental export so the plugin works on both.
export const ToggleGroupControl =
  StableToggleGroupControl || ExpToggleGroupControl;
export const ToggleGroupControlOption =
  StableToggleGroupControlOption || ExpToggleGroupControlOption;
