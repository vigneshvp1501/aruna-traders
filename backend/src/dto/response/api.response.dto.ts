export interface ApiResponseDto<T = any> {
  success: boolean;
  message: string;
  data: T | null;
  errorCode?: string;
  requestId?: string;
  timestamp: string;
}
