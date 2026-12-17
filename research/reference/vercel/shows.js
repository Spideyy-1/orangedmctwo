/* ==========================================================================
   Orange DMC — Section 6 ("Trade Shows") single source of truth
   All 12 events sourced directly from orangedmc.com in chronological order.
   Coordinates and labels are derived from lat/lng in plate-math.js.
   ========================================================================== */
(function (root) {
  'use strict';

  var SHOWS = [
    {
      id: 'austin',
      city: 'Austin',
      region: 'UNITED STATES',
      lat: 30.27,
      lng: -97.74,
      line: 'Austin, USA · 8 to 11 Jun 2026',
      endDate: '2026-06-11',
      image: {
        src: 'assets/imgs/shows/austin.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAAAQBACdASoQABQAPu1iqU2ppaOiMAgBMB2JYgCdACHwezEHfxUI6IOdAAD8fDbYiVbO5EabuTEnBth511ycQ71PtW0wTVkjkhc/eZ9WjqsUrNjoq+CSHFoCeW10TFtw0HIF7+0crm6mHQoAAAA='
      }
    },
    {
      id: 'moscow-otdykh',
      city: 'Moscow',
      chartLabel: 'Moscow',
      region: 'RUSSIA',
      lat: 55.75,
      lng: 37.62,
      line: 'OTDYKH Leisure · 2 to 4 Sep 2026',
      endDate: '2026-09-04',
      image: {
        src: 'assets/imgs/shows/moscow-otdykh.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAADwAwCdASoQABQAPu1iqU2ppaOiMAgBMB2JbACdMoMljBhhOKkpEO7AAPndeW2oX5cZugIgowFoKPQhMXVqYkFlyfbBf1KkXqaL/8YAXwFRFkpl14qwc+F6Q5/14FPeifhhhilrLIJGoEqFfPCUHJ2zT9gv8P7QcAAAAA=='
      }
    },
    {
      id: 'bahamas',
      city: 'Bahamas',
      region: 'THE BAHAMAS',
      lat: 25.03,
      lng: -77.40,
      line: 'ILTM North America · 28 Sep to 1 Oct 2026',
      endDate: '2026-10-01',
      image: {
        src: 'assets/imgs/shows/bahamas.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAACQAwCdASoQABQAPu1iqU2ppaOiMAgBMB2JQBfnBDrAE0PDrc1AAN5RiEseFwnJFZ9CY3ByBDVPhF1cYhHkQtfQV2VloY7Zb+CFBwh+Xn3QGHHOsV1V1NFSIHF+Ih/kZY3BKP5ycPsSP6TMITfggAAA'
      }
    },
    {
      id: 'rimini',
      city: 'Rimini',
      region: 'ITALY',
      lat: 44.06,
      lng: 12.57,
      line: 'TTG Rimini · 14 to 16 Oct 2026',
      endDate: '2026-10-16',
      image: {
        src: 'assets/imgs/shows/rimini.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAACQBACdASoQABQAPu1iqU2ppaOiMAgBMB2JZgCdMoMxpn/Ad164QfU/D1vkdAAA/lrMt+C+BcWgq7yjo1kq2kOU02y9FEDdcbLs+tZvL/+FMcLKoTf3lYt3nja4pIHzWB46qTmxf9thMEp2KoYNfdjoeOCD+Ns1OeufvP2XXAA='
      }
    },
    {
      id: 'singapore',
      city: 'Singapore',
      region: 'SINGAPORE',
      lat: 1.35,
      lng: 103.82,
      line: 'ITB Asia · 21 to 23 Oct 2026',
      endDate: '2026-10-23',
      image: {
        src: 'assets/imgs/shows/singapore.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAAAwBACdASoQABQAPu1iqU2ppaOiMAgBMB2JZQC7ACHwyF04DX7zjmzb9cAA/sVDC53MkCJtas45M3CkogVc74aA4qTgIwdzV43RPQ2cXTviX9lst7GWRQngrIxnMRKIAHt94E1r5XZBZUlxS+KSnuBzgDgAAA=='
      }
    },
    {
      id: 'london',
      city: 'London',
      region: 'UNITED KINGDOM',
      lat: 51.51,
      lng: -0.13,
      line: 'WTM London · 3 to 5 Nov 2026',
      endDate: '2026-11-05',
      image: {
        src: 'assets/imgs/shows/london.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAACwAwCdASoQABQAPu1iqU2ppaOiMAgBMB2JQBOgA3B3JB2YgPnIgADeBYRkcimNFsGLqsuuMq3PvrYysUlzklLNHXBmDWhukKt1iQgu9yvYngdFccyTpmQOKa5cUUkrAQlKoAAA'
      }
    },
    {
      id: 'cannes',
      city: 'Cannes',
      region: 'FRANCE',
      lat: 43.55,
      lng: 7.02,
      line: 'ILTM Cannes · 30 Nov to 3 Dec 2026',
      endDate: '2026-12-03',
      image: {
        src: 'assets/imgs/shows/cannes.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRnYAAABXRUJQVlA4IGoAAAAwBACdASoQABQAPu1iqk4ppaQiMAgBMB2JYgCdMoAB9Hr8pvLprTO6hQAA/lLYW0JOQGizoWHDWLQan+0iXGmBsvcUPrc8+2U3sEap5GtZjXLtVht1qnx70x5ywVYLMavEVNeWRF1EbCAA'
      }
    },
    {
      id: 'oslo-reiseliv',
      city: 'Oslo',
      chartLabel: 'Oslo',
      region: 'NORWAY',
      lat: 59.91,
      lng: 10.75,
      line: 'Reiselivsmessen · 9 to 11 Jan 2027',
      endDate: '2027-01-11',
      image: {
        src: 'assets/imgs/shows/oslo-reiseliv.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAACwAwCdASoQABQAPu1iqU2ppaOiMAgBMB2JYwAAP7URKZ0I1rbFFAD4q9NojsiCvzohaz/ClDOrazXOYhGMjNllo7If++NsFoPpO5NaYSvWnWTu/cBTV5c58uZtsDTAAAA='
      }
    },
    {
      id: 'oslo-match',
      city: 'Oslo',
      chartLabel: 'Oslo',
      region: 'NORWAY',
      lat: 59.91,
      lng: 10.75,
      line: 'Travel Match · 14 Jan 2027',
      endDate: '2027-01-14',
      image: {
        src: 'assets/imgs/shows/oslo-match.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAAAQBACdASoQABQAPu1iqU2ppaOiMAgBMB2JaACdH8ADAigubUSSudD2gAD+6ML1AJa7qR17cMUHN5GZY1qrZ2UeapSFtsFyliz4cViYoPgMHBOhdtCUOzkXJ6QmaOYm9aBILp2L6FuVmOCHqb+VHqAQpwXHbDMVEAAAAA=='
      }
    },
    {
      id: 'helsinki',
      city: 'Helsinki',
      region: 'FINLAND',
      lat: 60.17,
      lng: 24.94,
      line: 'Matka · 21 to 24 Jan 2027',
      endDate: '2027-01-24',
      image: {
        src: 'assets/imgs/shows/helsinki.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAABQAwCdASoQABQAPu1iqU2ppaOiMAgBMB2JQBOgBDqcCmlugAD+sQF3CNuw1LWAttqMR8RP5NHix8nRWLXp9/MgKRkueeu4A/3Qc5uANCrC5Mh7gjSbsJmaWVl3fv8d0EAAAA=='
      }
    },
    {
      id: 'moscow-mitt',
      city: 'Moscow',
      chartLabel: 'Moscow',
      region: 'RUSSIA',
      lat: 55.75,
      lng: 37.62,
      line: 'MITT · 26 to 28 Jan 2027',
      endDate: '2027-01-28',
      image: {
        src: 'assets/imgs/shows/moscow-mitt.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADwAwCdASoQABQAPu1iqU2ppaOiMAgBMB2JZQCdACHfCRZDO9c3UK/gAP7TGFwVGfBAflk9qVH2xWdqwbM+saHHn6FAoQHu16KUc4ip3rxi1ggreiIAAA=='
      }
    },
    {
      id: 'berlin',
      city: 'Berlin',
      region: 'GERMANY',
      lat: 52.52,
      lng: 13.40,
      line: 'ITB Berlin · 16 to 18 Mar 2027',
      endDate: '2027-03-18',
      image: {
        src: 'assets/imgs/shows/berlin.webp',
        width: 560,
        height: 700,
        lqip: 'data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAABQBACdASoQABQAPu1iqU2ppaOiMAgBMB2JbAC7H8IIAAZxeLd8T0x9f1gAAP0TaQtkLlyoURCFeTDtSTh8nA8juIopHNP6Pop5q8lyeD2T4e0SJScImagjfEAfBQ43Xmy3XfyJLzBnK9Zinc6yHJ/sxmcXbKFRp+TctBAKjPBNgkeejuOBrEU847AAAA=='
      }
    }
  ];

  root.ODMC_TRADE_SHOWS = {
    plateCode: 'PLATE VI',
    plateCaption: 'A chart of the twelve trade shows, joined as you read',
    shows: SHOWS
  };
})(window);
