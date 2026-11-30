export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  firstName?: string;
  lastName?: string;
  socialLinks?: {
    website?: string;
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    x?: string;
    youtube?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  content: string;
  banner: {
    url: string;
    width: number;
    height: number;
  };
  author: User;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  status: 'draft' | 'published';
  /** Present only while the post is published. */
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  content: string;
  user: User | null;
  blog: Blog;
  replies: Comment[];
  createdAt: string;
  updatedAt: string;
}

export type PaginatedResponse<T, K extends string> = {
  limit: number;
  offset: number;
  total: number;
} & {
  [key in K]: T[];
};

export type ErrorCode =
  | 'BadRequest'
  | 'InvalidInput'
  | 'ValidationError'
  | 'AuthenticationError'
  | 'AuthorizationError'
  | 'Unauthorized'
  | 'Forbidden'
  | 'InvalidCredentials'
  | 'UserAlreadyExists'
  | 'NotFound'
  | 'Conflict'
  | 'TooManyRequests'
  | 'PayloadTooLarge'
  | 'TokenReuseDetected'
  | 'ServerError'
  | 'InternalServerError';

/** Mirrors `validationErrorHandler`: Zod field errors are string arrays. */
export type ValidationError = {
  code: 'ValidationError';
  message: string;
  errors: Record<string, string[] | undefined>;
};

export type ErrorResponse = {
  code: ErrorCode;
  message: string;
};

export interface ActionResponse<T = unknown> {
  ok: boolean;
  err?: ValidationError | ErrorResponse;
  data?: T;
  /** Session credentials were revoked and the user must sign in again. */
  requiresLogin?: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: Pick<User, '_id' | 'username' | 'email' | 'role'>;
}

export interface BlogCreateResponse {
  blog: Blog;
}
