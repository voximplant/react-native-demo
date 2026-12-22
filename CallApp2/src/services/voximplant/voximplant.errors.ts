import {
  ConnectionError,
  ConnectionNetworkIssuesError,
  ConnectionTimeoutError,
  LoginAccountFrozenError,
  LoginError,
  LoginInvalidPasswordError,
  LoginInvalidUsernameError,
  LoginMauAccessDeniedError,
  LoginNetworkIssuesError,
  LoginTimeoutError,
  LoginTokenExpiredError,
} from '@voximplant/react-native-core';

export const toReadableError = (err: unknown): Error => {
  if (err instanceof LoginInvalidPasswordError) {
    return new Error('Invalid password');
  }
  if (err instanceof LoginInvalidUsernameError) {
    return new Error('Invalid username');
  }
  if (err instanceof LoginAccountFrozenError) {
    return new Error('Account frozen');
  }
  if (err instanceof LoginMauAccessDeniedError) {
    return new Error('Monthly active users limit reached');
  }
  if (err instanceof LoginTokenExpiredError) {
    return new Error('Token expired');
  }
  if (
    err instanceof LoginNetworkIssuesError ||
    err instanceof ConnectionNetworkIssuesError
  ) {
    return new Error('Network issues');
  }
  if (err instanceof LoginTimeoutError || err instanceof ConnectionTimeoutError) {
    return new Error('Connection timed out');
  }
  if (err instanceof LoginError) {
    return new Error(err.message);
  }
  if (err instanceof ConnectionError) {
    return new Error(err.message);
  }
  if (err instanceof Error) {
    return err;
  }
  return new Error('Something went wrong');
};