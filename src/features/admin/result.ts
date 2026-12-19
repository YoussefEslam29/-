import type { FieldError } from './schemas';

/** Keys of `Admin.notices` in the messages. Server Actions cannot read the page's language, so the screen translates. */
export type NoticeKey =
  | 'saved' | 'added' | 'deleted' | 'failed' | 'signIn' | 'notAllowed' | 'checkForm' | 'gone' | 'categoryInUse' | 'photosNotReady';

export type ActionResult<T = undefined> = {
  success: boolean;
  message: NoticeKey;
  data?: T;
  /** What is wrong with each box of a form. */
  fields?: Record<string, FieldError>;
};

export const ok = <T = undefined>(message: NoticeKey = 'saved', data?: T): ActionResult<T> => ({ success: true, message, data });
export const fail = (message: NoticeKey, fields?: Record<string, FieldError>): ActionResult<never> => ({ success: false, message, fields });
