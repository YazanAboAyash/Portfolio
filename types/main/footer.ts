/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

/** A footer column link; its label is `Footer.links.<labelKey>`. */
export interface FooterLink {
  href: string;
  labelKey: string;
  isExternal?: boolean;
}
