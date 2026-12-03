import React from "react";
import {
  authIconClass,
  authInputBaseClass,
  authInputPaddingLeftIcon,
  authInputPaddingPlain,
} from "./authTheme";

export interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  wrapperClassName?: string;
}

/**
 * Unified auth text/email input with optional leading icon and focus ring.
 */
const AuthInput = React.forwardRef<HTMLInputElement, AuthInputProps>(
  function AuthInput(
    {
      icon = null,
      className = "",
      wrapperClassName = "",
      type = "text",
      ...props
    },
    ref,
  ) {
    const padding = icon ? authInputPaddingLeftIcon : authInputPaddingPlain;

    return (
      <div className={`relative ${wrapperClassName}`.trim()}>
        {icon ? <span className={authIconClass}>{icon}</span> : null}
        <input
          ref={ref}
          type={type}
          className={`${authInputBaseClass} ${padding} ${className}`.trim()}
          {...props}
        />
      </div>
    );
  },
);

AuthInput.displayName = "AuthInput";

export default AuthInput;
