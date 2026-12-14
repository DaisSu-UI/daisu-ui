import {
  NavbarPlaceholder,
  NavbarFrame,
  NavbarContent,
  NavbarTitle,
  NavbarTitleText,
  NavbarCapsuleSlot,
  NavbarAction,
  NavbarBackCircle,
  NavbarRightButton,
  NavbarRightButtonLabel,
  NavbarCapsuleFrame,
  NavbarCapsuleButton,
  NavbarCapsuleDivider,
} from './primitives/Navbar.js';
import { NavbarRoot, NavbarCapsuleRoot } from './primitives/Navbar.js';

import type { ReactNode } from '@lynx-js/react';
import { Icon } from './Icon.js';
import type { ButtonEffect, ButtonGlassOptions } from './buttonEffect.js';
import { GlassBackdrop, GlassSurface } from './GlassSurface.js';

export type NavbarProps = {
  title?: ReactNode;
  variant?: 'business' | 'standard';
  onBack?: () => void;
  rightLabel?: string;
  onRight?: () => void;
  rightDisabled?: boolean;
  rightContent?: ReactNode;
  statusBarHeight?: number;
  leftText?: string;
  rightText?: string;
  leftArrow?: boolean;
  /** Defaults to native Liquid Glass on supported iOS 26+ hosts; use default to opt out. */
  backButtonEffect?: ButtonEffect;
  backButtonGlass?: ButtonGlassOptions;
  /** Material for the built-in right action. */
  rightButtonEffect?: ButtonEffect;
  rightButtonGlass?: ButtonGlassOptions;
  bordered?: boolean;
  fixed?: boolean;
  placeholder?: boolean;
  zIndex?: number;
  safeAreaInsetTop?: boolean;
  leftDisabled?: boolean;
  left?: ReactNode;
  right?: ReactNode;
  capsule?: ReactNode;
  className?: string;
  onLeftTap?: () => void;
  onRightTap?: () => void;
};

/** Existing callers retain the original business appearance and callbacks. */
export function Navbar(props: NavbarProps) {
  return (
    <NavbarRoot
      {...props}
      render={({
        fixed,
        placeholder,
        height,
        contentHeight,
        standard,
        bordered,
        className,
        topInset,
        zIndex,
        title,
        capsule,
        leftDisabled,
        handleLeft,
        leftText,
        localeText,
        left,
        leftArrow,
        backButtonEffect,
        rightNode,
        label,
        rightDisabled,
        handleRight,
      }) => (
        <>
          {fixed && placeholder ? (
            <NavbarPlaceholder
              className="ui-navbar-placeholder"
              style={{ height: `${height}px` }}
            />
          ) : null}
          <NavbarFrame
            className={`${standard ? 'ui-navbar' : 'navbar'} ${bordered ? 'ui-navbar-bordered' : ''} ${className}`}
            flatten={false}
            style={{
              height: `${height}px`,
              position: fixed ? 'fixed' : 'relative',
              top: fixed ? '0px' : 'auto',
              left: fixed ? '0px' : 'auto',
              width: '100%',
              paddingTop: standard ? `${topInset}px` : '0px',
              zIndex: fixed ? zIndex : 0,
            }}
          >
            <NavbarContent
              className={standard ? 'ui-navbar-content' : 'navbar-content'}
              style={{ height: `${contentHeight}px`, ...(standard ? {} : { top: `${topInset}px` }) }}
            >
              <NavbarTitle className={standard ? 'ui-navbar-title' : `nav-center${rightNode == null && !label ? ' nav-center-no-right' : ''}`}>
                {typeof title === 'string' || typeof title === 'number' ? (
                  <NavbarTitleText
                    className={standard ? '' : 'nav-title'}
                    text-maxline="1"
                    text-overflow="ellipsis"
                  >
                    {title}
                  </NavbarTitleText>
                ) : (
                  title
                )}
              </NavbarTitle>
              {capsule != null ? (
                <NavbarCapsuleSlot
                  className={standard ? 'ui-navbar-capsule-slot' : 'nav-action nav-left'}
                >
                  {capsule}
                </NavbarCapsuleSlot>
              ) : (
                <NavbarAction
                  className={`${standard ? 'ui-navbar-action ui-navbar-left' : 'nav-action nav-left'} ${leftDisabled ? 'ui-navbar-disabled' : ''}`}
                  bindtap={handleLeft}
                  accessibility-element
                  accessibility-traits="button"
                  accessibility-label={leftText || localeText('navbar.back')}
                >
                  {left ?? (
                    <>
                      {(leftArrow ?? !standard) ? (
                        standard && backButtonEffect === 'default' ? (
                          <Icon name="left" size={24} color="var(--cso-ui-navbar-back-icon-color)" />
                        ) : (
                          <NavbarBackCircle
                            className={`${standard ? 'ui-navbar-back-circle' : 'nav-back-circle nav-circle-button'} ${backButtonEffect === 'glass' ? 'ui-navbar-back-effect-glass' : ''}`}
                          >
                            {backButtonEffect === 'glass' ? (
                              <GlassSurface
                                className="ui-navbar-back-glass"
                                interactive={!leftDisabled}
                                options={props.backButtonGlass}
                              />
                            ) : null}
                            <Icon name="left" size={24} color="var(--cso-ui-navbar-back-icon-color)" />
                          </NavbarBackCircle>
                        )
                      ) : null}
                      {leftText ? <text>{leftText}</text> : null}
                    </>
                  )}
                </NavbarAction>
              )}
              {standard ? (
                rightNode != null || label ? (
                  <NavbarAction
                    className={`ui-navbar-action ui-navbar-right ${rightDisabled ? 'ui-navbar-disabled' : ''}`}
                    bindtap={handleRight}
                    accessibility-element
                    accessibility-traits="button"
                    accessibility-label={label || localeText('navbar.action')}
                  >
                    {rightNode ?? (props.rightButtonEffect === 'glass' ? (
                      <NavbarRightButton className="ui-navbar-right-glass">
                        <GlassBackdrop glass={props.rightButtonGlass} />
                        <NavbarRightButtonLabel className="ui-navbar-right-glass-label">
                          {label}
                        </NavbarRightButtonLabel>
                      </NavbarRightButton>
                    ) : <text>{label}</text>)}
                  </NavbarAction>
                ) : null
              ) : (
                <NavbarAction className="nav-action nav-right">
                  {rightNode ??
                    (label ? (
                      <NavbarRightButton
                        className={`nav-right-button ${props.rightButtonEffect === 'glass' ? 'ui-navbar-right-glass' : ''} ${rightDisabled ? 'nav-right-button-disabled' : ''}`}
                        bindtap={handleRight}
                      >
                        {props.rightButtonEffect === 'glass' ? <GlassBackdrop glass={props.rightButtonGlass} /> : null}
                        <NavbarRightButtonLabel
                          className={`nav-right-button-label ui-navbar-right-glass-label ${rightDisabled ? 'nav-right-button-label-disabled' : ''}`}
                        >
                          {label}
                        </NavbarRightButtonLabel>
                      </NavbarRightButton>
                    ) : null)}
                </NavbarAction>
              )}
            </NavbarContent>
          </NavbarFrame>
        </>
      )}
    />
  );
}

export type NavbarCapsuleProps = {
  onBack?: () => void;
  onBackHome?: () => void;
  disabled?: boolean;
  className?: string;
};
export function NavbarCapsule(props: NavbarCapsuleProps) {
  return (
    <NavbarCapsuleRoot
      {...props}
      render={({
        disabled,
        className,
        localeText,
        handleNavbarCapsuleFrameTap,
        handleNavbarCapsuleButtonTap,
        handleNavbarCapsuleButtonTap2,
      }) => (
        <NavbarCapsuleFrame
          className={`ui-navbar-capsule ${disabled ? 'ui-navbar-disabled' : ''} ${className}`}
          catchtap={handleNavbarCapsuleFrameTap}
        >
          <NavbarCapsuleButton
            className="ui-navbar-capsule-button"
            accessibility-element
            accessibility-traits="button"
            accessibility-label={localeText('navbar.up')}
            bindtap={handleNavbarCapsuleButtonTap}
          >
            <Icon name="left" size={18} color="var(--cso-ui-navbar-back-icon-color)" />
          </NavbarCapsuleButton>
          <NavbarCapsuleDivider className="ui-navbar-capsule-divider" />
          <NavbarCapsuleButton
            className="ui-navbar-capsule-button"
            accessibility-element
            accessibility-traits="button"
            accessibility-label={localeText('navbar.home')}
            bindtap={handleNavbarCapsuleButtonTap2}
          >
            <Icon name="home" size={18} />
          </NavbarCapsuleButton>
        </NavbarCapsuleFrame>
      )}
    />
  );
}
