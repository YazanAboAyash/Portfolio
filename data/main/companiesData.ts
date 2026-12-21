/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

export interface CompanyLogo {
  id: string;
  name: string;
  logo: string;
  url: string;
  /** Year the work there started, shown as "since 2025". */
  since: string;
}

/** Current employers, shown under the hero. One entry each. */
export const companiesData: CompanyLogo[] = [
  {
    id: "avarno",
    name: "avarno GmbH",
    logo: "/assets/companies/avarno.png",
    url: "https://avarno.de",
    since: "2025",
  },
  {
    id: "botgenossen",
    name: "Botgenossen GmbH",
    logo: "/assets/companies/botgenossen.png",
    url: "https://botgenossen.de",
    since: "2025",
  },
];
