export interface BaseApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface Page {
  pageNumber: number;
  pageSize: number;
}

export interface ApiResponseLoginOut {
  code: number;
  message: string;
  data: User;
}

export interface ApiResponseAuthCheckToken {
  code: number;
  message: string;
  data: User;
}

export interface ApiRequestUserList {
  pageNumber: number;
  pageSize: number;
  keyword?: string;
}

export interface User {
  role: string | null;
  username: string;
  uuid: string;
  oidcSubject: string;
  displayName: string | null;
  email: string | null;
  enabled: boolean;
  emailVerified: boolean;
  requiredActions: string[];
  mapped: boolean;
  create_time: string | null;
}

export interface ApiResponseUserList {
  code: number;
  message: string;
  data: User[];
  total: number;
}

export interface ApiRequestDeleteUser {
  uuid: string;
}

export interface ApiResponseDeleteUser {
  code: number;
  message: string;
  data: {
    user_id: string;
  };
}

export interface ApiRequestCentralUserAction {
  oidcSubject: string;
}

export interface ApiRequestUpdateCentralUserStatus
  extends ApiRequestCentralUserAction {
  enabled: boolean;
}

export interface ApiResponseResetCentralUserPassword {
  code: number;
  message: string;
  data: {
    username: string;
    temporaryPassword: string;
  };
}

export interface ApiResponseCentralUserAction {
  code: number;
  message: string;
  data: {
    oidcSubject: string;
    enabled?: boolean;
  };
}

export interface ApiResponseLoginUserInfo {
  code: number;
  message: string;
  data: User;
}

export interface ApiRequestSyncImage {}

interface SyncImage {}
export interface ApiResponseSyncImage extends BaseApiResponse<SyncImage> {
  task_id: string;
}

interface SyncImageProgress {
  state: string;
  current: number;
  total: number;
  status: string;
  result?: unknown;
}

export interface ApiResponseSyncImageProgress
  extends BaseApiResponse<SyncImageProgress> {}

export interface ApiRequestWeddingMusicList {
  pageNumber: number;
  pageSize: number;
  keyword?: string;
}

export interface WeddingMusic {
  id: string | number;
  title: string;
  artist: string;
  path: string;
  album?: string;
}
export interface ApiResponseWeddingMusic {
  code: number;
  message: string;
  data: WeddingMusic[];
  total: number;
}

export interface ApiRequestWeddingImageList {
  pageNumber: number;
  pageSize: number;
  keyword?: string;
}
export interface ApiRequestDeleteWeddingImage {
  id: string | number;
}
export interface ApiRequestEditWeddingImage {
  id: string | number;
  title?: string;
  description?: string;
  order?: number;
  src?: string;
  isShow?: boolean;
}

export interface WeddingImage {
  id: string | number;
  title: string;
  description: string;
  order: number;
  src: string;
  created_at: string;
  updated_at: string;
}
export interface ApiResponseWeddingImage {
  code: number;
  message: string;
  data: WeddingImage[];
  total: number;
}

export interface ApiResponseDeleteWeddingMusic {
  code: number;
  message: string;
  data: any;
}

export interface ApiResponseEditWeddingImage {
  code: number;
  message: string;
  data: any;
}

export interface ApiRequestAddWeddingMusic {
  title: string;
  artist: string;
  url: string;
  album?: string;
}

export interface ApiResponseAddWeddingMusic {
  code: number;
  message: string;
  data: {
    music_id: string;
  };
}

export interface ApiRequestAddWeddingImage {
  title: string;
  description: string;
  src: string;
  order?: number;
}

export interface ApiResponseAddWeddingImage {
  code: number;
  message: string;
  data: {
    image_id: string;
  };
}

export interface ApiRequestAllOssImage {
  pageNumber: number;
  pageSize: number;
  keyword?: string;
}

export interface OssImage {}
export interface ApiResponseAllOssImage {
  code: number;
  message: string;
  data: OssImage[];
  total: number;
}
