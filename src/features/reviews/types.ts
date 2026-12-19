export type Review = {
  id: string;
  /** First name only. */
  name: string;
  text?: string;
  /** A picture of the chat, with the phone number cropped out. */
  image?: string;
  /** The client said yes to it being on the site. Nothing is published without it. */
  agreed: boolean;
  published: boolean;
};
