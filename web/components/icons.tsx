"use client";

import {
  Cube, Stack, Atom, Target, Lock, Clock,
  HandPalm, RocketLaunch, Wrench, Eye, Compass,
  type IconProps,
} from "@phosphor-icons/react";
import type { ComponentType } from "react";

const AXIS_ICON: Record<string, ComponentType<IconProps>> = {
  form: Cube,
  architecture: Stack,
  substance: Atom,
  purpose: Target,
  control: Lock,
  timeline: Clock,
};

const FACTION_ICON: Record<string, ComponentType<IconProps>> = {
  halt: HandPalm,
  accelerationist: RocketLaunch,
  "tool-only": Wrench,
  "cautious-oracle": Eye,
  independent: Compass,
};

export function AxisIcon({ axis, ...props }: { axis: string } & IconProps) {
  const Icon = AXIS_ICON[axis] ?? Cube;
  return <Icon weight="duotone" {...props} />;
}

export function FactionIcon({ faction, ...props }: { faction: string } & IconProps) {
  const Icon = FACTION_ICON[faction] ?? Compass;
  return <Icon weight="duotone" {...props} />;
}
