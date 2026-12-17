export type ServiceResult<T> = {
  data: T;
  /** True when the backend couldn't be reached and marked mock data was used. */
  isMock: boolean;
};
