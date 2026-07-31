export class ApiResponse<T = any> {
  public success: boolean;
  public message: string;
  public data: T | null;
  public errorCode?: string;
  public requestId?: string;
  public timestamp: string;

  constructor(success: boolean, message: string, data: T | null = null, errorCode?: string, requestId?: string) {
    this.success = success;
    this.message = message;
    this.data = data;
    if (errorCode) this.errorCode = errorCode;
    if (requestId) this.requestId = requestId;
    this.timestamp = new Date().toISOString();
  }

  static success<T>(data: T, message: string = 'Success', requestId?: string) {
    return new ApiResponse<T>(true, message, data, undefined, requestId);
  }

  static error(message: string, errorCode?: string, data: any = null, requestId?: string) {
    return new ApiResponse<any>(false, message, data, errorCode, requestId);
  }
}
