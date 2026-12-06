"use client";

import { forwardRef, type ComponentType, type SVGProps } from "react";
import { ArrowRight as PhArrowRight, ArrowSquareOut as PhArrowSquareOut, X as PhX, GithubLogo } from "@phosphor-icons/react";
import { BoltIcon } from "@solar-icons/react/bold-duotone/bolt";
import { CheckCircleIcon } from "@solar-icons/react/bold-duotone/check-circle";
import { CodeSquareIcon } from "@solar-icons/react/bold-duotone/code-square";
import { CpuIcon } from "@solar-icons/react/bold-duotone/cpu";
import { HamburgerMenuIcon } from "@solar-icons/react/bold-duotone/hamburger-menu";
import { HomeIcon } from "@solar-icons/react/bold-duotone/home";
import { LayersIcon } from "@solar-icons/react/bold-duotone/layers";
import { LockKeyholeIcon } from "@solar-icons/react/bold-duotone/lock-keyhole";
import { ShieldIcon } from "@solar-icons/react/bold-duotone/shield";
import { CupStarIcon } from "@solar-icons/react/bold-duotone/cup-star";
import { BookIcon } from "@solar-icons/react/bold-duotone/book";
import { DollarMinimalisticIcon } from "@solar-icons/react/bold-duotone/dollar-minimalistic";
import { GiftIcon } from "@solar-icons/react/bold-duotone/gift";
import { GitBranchIcon } from "@solar-icons/react/bold-duotone/git-branch";
import { EyeClosedIcon } from "@solar-icons/react/bold-duotone/eye-closed";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  size?: number | string;
  weight?: string;
}

type SolarIcon = ComponentType<{ size?: number | string } & Record<string, unknown>>;

function wrap(Solar: SolarIcon, name: string) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ size = "1em", weight, ...rest }, ref) {
    void weight;
    return <Solar ref={ref} size={size} {...rest} />;
  });
  Icon.displayName = name;
  return Icon;
}

function plain(Ph: ComponentType<Record<string, unknown>>, name: string) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ weight, ...rest }, ref) {
    void weight;
    return <Ph ref={ref} weight="bold" {...rest} />;
  });
  Icon.displayName = name;
  return Icon;
}

export const ArrowRight = plain(PhArrowRight as never, "ArrowRight");
export const ArrowSquareOut = plain(PhArrowSquareOut as never, "ArrowSquareOut");
export const X = plain(PhX as never, "X");
export { GithubLogo };

export const Check = wrap(CheckCircleIcon as never, "Check");
export const Lightning = wrap(BoltIcon as never, "Lightning");
export const Shield = wrap(ShieldIcon as never, "Shield");
export const LockKey = wrap(LockKeyholeIcon as never, "LockKey");
export const Cpu = wrap(CpuIcon as never, "Cpu");
export const Code = wrap(CodeSquareIcon as never, "Code");
export const Layers = wrap(LayersIcon as never, "Layers");
export const House = wrap(HomeIcon as never, "House");
export const List = wrap(HamburgerMenuIcon as never, "List");
export const Trophy = wrap(CupStarIcon as never, "Trophy");
export const Dollar = wrap(DollarMinimalisticIcon as never, "Dollar");
export const Gift = wrap(GiftIcon as never, "Gift");
export const GitBranch = wrap(GitBranchIcon as never, "GitBranch");
export const EyeClosed = wrap(EyeClosedIcon as never, "EyeClosed");
export const BookOpen = wrap(BookIcon as never, "BookOpen");

export const CATEGORY_ICONS = { Lightning, Shield, LockKey, Cpu, Code, Layers } as const;
