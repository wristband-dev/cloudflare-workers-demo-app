import axios from 'axios';

const CSRF_TOKEN_COOKIE_NAME = 'CSRF-TOKEN';
const CSRF_TOKEN_HEADER_NAME = 'X-CSRF-TOKEN';
const JSON_MEDIA_TYPE = 'application/json;charset=UTF-8';

const frontendApiClient = axios.create({
  baseURL: window.location.origin,
  headers: { 'Content-Type': JSON_MEDIA_TYPE, Accept: JSON_MEDIA_TYPE },
  /* WRISTBAND_TOUCHPOINT - CSRF */
  // When CSRF protection is on, the Worker sets a "CSRF-TOKEN" cookie when it saves the session. Axios copies it into
  // the "X-CSRF-TOKEN" request header, and the Worker compares it to the token stored in the encrypted session. When
  // CSRF protection is off, there's no cookie, so Axios sends no header.
  xsrfCookieName: CSRF_TOKEN_COOKIE_NAME,
  xsrfHeaderName: CSRF_TOKEN_HEADER_NAME,
  withCredentials: true,
  withXSRFToken: true,
});

export default frontendApiClient;
