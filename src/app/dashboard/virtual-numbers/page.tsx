'use client';

import Image from 'next/image';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { OTPOrder, OTPServiceItem, otpApi } from '@/lib/api';
import { getToken } from '@/lib/tokenStore';
import { formatCurrency } from '@/lib/utils';
import OtpVerificationModal from '@/components/OtpVerificationModal';
import DashboardPromoBanner from '@/components/DashboardPromoBanner';

const COUNTRIES = [
  { code: 'AF', name: 'Afghanistan' },
  { code: 'AX', name: 'Åland Islands' },
  { code: 'AL', name: 'Albania' },
  { code: 'DZ', name: 'Algeria' },
  { code: 'AS', name: 'American Samoa' },
  { code: 'AD', name: 'Andorra' },
  { code: 'AO', name: 'Angola' },
  { code: 'AI', name: 'Anguilla' },
  { code: 'AQ', name: 'Antarctica' },
  { code: 'AG', name: 'Antigua and Barbuda' },
  { code: 'AR', name: 'Argentina' },
  { code: 'AM', name: 'Armenia' },
  { code: 'AW', name: 'Aruba' },
  { code: 'AU', name: 'Australia' },
  { code: 'AT', name: 'Austria' },
  { code: 'AZ', name: 'Azerbaijan' },
  { code: 'BS', name: 'Bahamas' },
  { code: 'BH', name: 'Bahrain' },
  { code: 'BD', name: 'Bangladesh' },
  { code: 'BB', name: 'Barbados' },
  { code: 'BY', name: 'Belarus' },
  { code: 'BE', name: 'Belgium' },
  { code: 'BZ', name: 'Belize' },
  { code: 'BJ', name: 'Benin' },
  { code: 'BM', name: 'Bermuda' },
  { code: 'BT', name: 'Bhutan' },
  { code: 'BO', name: 'Bolivia' },
  { code: 'BQ', name: 'Bonaire, Sint Eustatius and Saba' },
  { code: 'BA', name: 'Bosnia and Herzegovina' },
  { code: 'BW', name: 'Botswana' },
  { code: 'BV', name: 'Bouvet Island' },
  { code: 'BR', name: 'Brazil' },
  { code: 'IO', name: 'British Indian Ocean Territory' },
  { code: 'BN', name: 'Brunei Darussalam' },
  { code: 'BG', name: 'Bulgaria' },
  { code: 'BF', name: 'Burkina Faso' },
  { code: 'BI', name: 'Burundi' },
  { code: 'CV', name: 'Cabo Verde' },
  { code: 'KH', name: 'Cambodia' },
  { code: 'CM', name: 'Cameroon' },
  { code: 'CA', name: 'Canada' },
  { code: 'KY', name: 'Cayman Islands' },
  { code: 'CF', name: 'Central African Republic' },
  { code: 'TD', name: 'Chad' },
  { code: 'CL', name: 'Chile' },
  { code: 'CN', name: 'China' },
  { code: 'CX', name: 'Christmas Island' },
  { code: 'CC', name: 'Cocos (Keeling) Islands' },
  { code: 'CO', name: 'Colombia' },
  { code: 'KM', name: 'Comoros' },
  { code: 'CG', name: 'Congo' },
  { code: 'CD', name: 'Congo (DRC)' },
  { code: 'CK', name: 'Cook Islands' },
  { code: 'CR', name: 'Costa Rica' },
  { code: 'CI', name: "Côte d'Ivoire" },
  { code: 'HR', name: 'Croatia' },
  { code: 'CU', name: 'Cuba' },
  { code: 'CW', name: 'Curaçao' },
  { code: 'CY', name: 'Cyprus' },
  { code: 'CZ', name: 'Czechia' },
  { code: 'DK', name: 'Denmark' },
  { code: 'DJ', name: 'Djibouti' },
  { code: 'DM', name: 'Dominica' },
  { code: 'DO', name: 'Dominican Republic' },
  { code: 'EC', name: 'Ecuador' },
  { code: 'EG', name: 'Egypt' },
  { code: 'SV', name: 'El Salvador' },
  { code: 'GQ', name: 'Equatorial Guinea' },
  { code: 'ER', name: 'Eritrea' },
  { code: 'EE', name: 'Estonia' },
  { code: 'SZ', name: 'Eswatini' },
  { code: 'ET', name: 'Ethiopia' },
  { code: 'FK', name: 'Falkland Islands' },
  { code: 'FO', name: 'Faroe Islands' },
  { code: 'FJ', name: 'Fiji' },
  { code: 'FI', name: 'Finland' },
  { code: 'FR', name: 'France' },
  { code: 'GF', name: 'French Guiana' },
  { code: 'PF', name: 'French Polynesia' },
  { code: 'TF', name: 'French Southern Territories' },
  { code: 'GA', name: 'Gabon' },
  { code: 'GM', name: 'Gambia' },
  { code: 'GE', name: 'Georgia' },
  { code: 'DE', name: 'Germany' },
  { code: 'GH', name: 'Ghana' },
  { code: 'GI', name: 'Gibraltar' },
  { code: 'GR', name: 'Greece' },
  { code: 'GL', name: 'Greenland' },
  { code: 'GD', name: 'Grenada' },
  { code: 'GP', name: 'Guadeloupe' },
  { code: 'GU', name: 'Guam' },
  { code: 'GT', name: 'Guatemala' },
  { code: 'GG', name: 'Guernsey' },
  { code: 'GN', name: 'Guinea' },
  { code: 'GW', name: 'Guinea-Bissau' },
  { code: 'GY', name: 'Guyana' },
  { code: 'HT', name: 'Haiti' },
  { code: 'HM', name: 'Heard & McDonald Islands' },
  { code: 'VA', name: 'Holy See (Vatican)' },
  { code: 'HN', name: 'Honduras' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'HU', name: 'Hungary' },
  { code: 'IS', name: 'Iceland' },
  { code: 'IN', name: 'India' },
  { code: 'ID', name: 'Indonesia' },
  { code: 'IR', name: 'Iran' },
  { code: 'IQ', name: 'Iraq' },
  { code: 'IE', name: 'Ireland' },
  { code: 'IM', name: 'Isle of Man' },
  { code: 'IL', name: 'Israel' },
  { code: 'IT', name: 'Italy' },
  { code: 'JM', name: 'Jamaica' },
  { code: 'JP', name: 'Japan' },
  { code: 'JE', name: 'Jersey' },
  { code: 'JO', name: 'Jordan' },
  { code: 'KZ', name: 'Kazakhstan' },
  { code: 'KE', name: 'Kenya' },
  { code: 'KI', name: 'Kiribati' },
  { code: 'KP', name: 'North Korea' },
  { code: 'KR', name: 'South Korea' },
  { code: 'KW', name: 'Kuwait' },
  { code: 'KG', name: 'Kyrgyzstan' },
  { code: 'LA', name: 'Laos' },
  { code: 'LV', name: 'Latvia' },
  { code: 'LB', name: 'Lebanon' },
  { code: 'LS', name: 'Lesotho' },
  { code: 'LR', name: 'Liberia' },
  { code: 'LY', name: 'Libya' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'LT', name: 'Lithuania' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'MO', name: 'Macao' },
  { code: 'MG', name: 'Madagascar' },
  { code: 'MW', name: 'Malawi' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'MV', name: 'Maldives' },
  { code: 'ML', name: 'Mali' },
  { code: 'MT', name: 'Malta' },
  { code: 'MH', name: 'Marshall Islands' },
  { code: 'MQ', name: 'Martinique' },
  { code: 'MR', name: 'Mauritania' },
  { code: 'MU', name: 'Mauritius' },
  { code: 'YT', name: 'Mayotte' },
  { code: 'MX', name: 'Mexico' },
  { code: 'FM', name: 'Micronesia' },
  { code: 'MD', name: 'Moldova' },
  { code: 'MC', name: 'Monaco' },
  { code: 'MN', name: 'Mongolia' },
  { code: 'ME', name: 'Montenegro' },
  { code: 'MS', name: 'Montserrat' },
  { code: 'MA', name: 'Morocco' },
  { code: 'MZ', name: 'Mozambique' },
  { code: 'MM', name: 'Myanmar' },
  { code: 'NA', name: 'Namibia' },
  { code: 'NR', name: 'Nauru' },
  { code: 'NP', name: 'Nepal' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'NC', name: 'New Caledonia' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'NI', name: 'Nicaragua' },
  { code: 'NE', name: 'Niger' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'NU', name: 'Niue' },
  { code: 'NF', name: 'Norfolk Island' },
  { code: 'MK', name: 'North Macedonia' },
  { code: 'MP', name: 'Northern Mariana Islands' },
  { code: 'NO', name: 'Norway' },
  { code: 'OM', name: 'Oman' },
  { code: 'PK', name: 'Pakistan' },
  { code: 'PW', name: 'Palau' },
  { code: 'PS', name: 'Palestine' },
  { code: 'PA', name: 'Panama' },
  { code: 'PG', name: 'Papua New Guinea' },
  { code: 'PY', name: 'Paraguay' },
  { code: 'PE', name: 'Peru' },
  { code: 'PH', name: 'Philippines' },
  { code: 'PN', name: 'Pitcairn' },
  { code: 'PL', name: 'Poland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'PR', name: 'Puerto Rico' },
  { code: 'QA', name: 'Qatar' },
  { code: 'RE', name: 'Réunion' },
  { code: 'RO', name: 'Romania' },
  { code: 'RU', name: 'Russia' },
  { code: 'RW', name: 'Rwanda' },
  { code: 'BL', name: 'Saint Barthélemy' },
  { code: 'SH', name: 'Saint Helena' },
  { code: 'KN', name: 'Saint Kitts and Nevis' },
  { code: 'LC', name: 'Saint Lucia' },
  { code: 'MF', name: 'Saint Martin' },
  { code: 'PM', name: 'Saint Pierre and Miquelon' },
  { code: 'VC', name: 'Saint Vincent and the Grenadines' },
  { code: 'WS', name: 'Samoa' },
  { code: 'SM', name: 'San Marino' },
  { code: 'ST', name: 'Sao Tome and Principe' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'SN', name: 'Senegal' },
  { code: 'RS', name: 'Serbia' },
  { code: 'SC', name: 'Seychelles' },
  { code: 'SL', name: 'Sierra Leone' },
  { code: 'SG', name: 'Singapore' },
  { code: 'SX', name: 'Sint Maarten' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'SI', name: 'Slovenia' },
  { code: 'SB', name: 'Solomon Islands' },
  { code: 'SO', name: 'Somalia' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'GS', name: 'South Georgia' },
  { code: 'SS', name: 'South Sudan' },
  { code: 'ES', name: 'Spain' },
  { code: 'LK', name: 'Sri Lanka' },
  { code: 'SD', name: 'Sudan' },
  { code: 'SR', name: 'Suriname' },
  { code: 'SJ', name: 'Svalbard and Jan Mayen' },
  { code: 'SE', name: 'Sweden' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'SY', name: 'Syria' },
  { code: 'TW', name: 'Taiwan' },
  { code: 'TJ', name: 'Tajikistan' },
  { code: 'TZ', name: 'Tanzania' },
  { code: 'TH', name: 'Thailand' },
  { code: 'TL', name: 'Timor-Leste' },
  { code: 'TG', name: 'Togo' },
  { code: 'TK', name: 'Tokelau' },
  { code: 'TO', name: 'Tonga' },
  { code: 'TT', name: 'Trinidad and Tobago' },
  { code: 'TN', name: 'Tunisia' },
  { code: 'TR', name: 'Turkey' },
  { code: 'TM', name: 'Turkmenistan' },
  { code: 'TC', name: 'Turks and Caicos Islands' },
  { code: 'TV', name: 'Tuvalu' },
  { code: 'UG', name: 'Uganda' },
  { code: 'UA', name: 'Ukraine' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'US', name: 'United States' },
  { code: 'UM', name: 'United States Minor Outlying Islands' },
  { code: 'UY', name: 'Uruguay' },
  { code: 'UZ', name: 'Uzbekistan' },
  { code: 'VU', name: 'Vanuatu' },
  { code: 'VE', name: 'Venezuela' },
  { code: 'VN', name: 'Vietnam' },
  { code: 'VG', name: 'Virgin Islands (British)' },
  { code: 'VI', name: 'Virgin Islands (U.S.)' },
  { code: 'WF', name: 'Wallis and Futuna' },
  { code: 'EH', name: 'Western Sahara' },
  { code: 'YE', name: 'Yemen' },
  { code: 'ZM', name: 'Zambia' },
  { code: 'ZW', name: 'Zimbabwe' },
];

// Clean SVG Country Flag with automatic code badge fallback
function CountryFlag({
  code,
  name,
  className = 'w-5 h-3.5',
}: {
  code: string;
  name?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const lc = (code || '').toLowerCase();

  if (imgError || !code) {
    return (
      <span className="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
        {code}
      </span>
    );
  }

  return (
    <Image
      src={`/flags/${lc}.svg`}
      alt={name || code}
      width={20}
      height={14}
      onError={() => setImgError(true)}
      className={`${className} object-cover rounded-xs border border-slate-200/80 shrink-0 shadow-2xs`}
      loading="lazy"
      unoptimized
    />
  );
}

// Authentic Caryvn SVG Platform Icons (zero emojis, un-skewed TikTok)
const PlatformIcon = ({ name, className = 'w-4 h-4' }: { name: string; className?: string }) => {
  const n = String(name || '').toLowerCase();
  if (n.includes('whatsapp')) {
    return (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
      </svg>
    );
  }
  if (n.includes('telegram')) {
    return (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    );
  }
  if (n.includes('instagram')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth="2" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" strokeWidth="2" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (n.includes('tiktok')) {
    return (
      <svg className={className} viewBox="0 0 461 512.235" fill="none">
        <g fillRule="nonzero">
          <path fill="#2DCCD3" d="M370.934 98.964c19.378 19.981 43.543 32.158 67.898 37.7v-15.005c-22.884-1.621-46.823-8.822-67.898-22.695zM230.952 0v335.533c0 43.959-31.593 72.234-70.009 72.234-12.743 0-24.844-2.978-35.363-8.483 13.346 17.041 34.421 26.843 57.531 26.843 38.417 0 70.01-28.275 70.01-72.272V18.322h60.886C312.348 12.479 310.99 6.371 309.934 0h-78.982zM181 195.062v-16.627c-7.691-1.281-15.382-1.696-21.753-1.696C72.573 176.739 0 246.296 0 332.555c0 56.626 27.559 105.033 69.444 133.685-29.18-28.953-47.276-69.481-47.276-115.362 0-86.109 72.347-155.628 158.832-155.816z" />
          <path fill="#F1204A" d="M318.87 329.991c0 107.144-81.96 163.921-159.209 163.921-33.44 0-64.505-10.103-90.217-27.672 28.879 28.652 68.616 45.995 112.385 45.995 77.248 0 159.208-56.777 159.208-163.921V173.723c-7.69-5.203-15.08-11.272-22.167-18.36v174.628zm-193.289 69.294c-9.426-11.914-15.043-27.334-15.043-45.43 0-50.782 39.698-77.624 92.629-72.045v-85.052c-7.69-1.282-15.381-1.697-21.79-1.697H181v68.389c-52.931-5.542-92.63 21.263-92.63 72.083 0 29.707 15.193 52.252 37.211 63.752zm313.251-262.621v63.525c-35.174 0-68.464-6.711-97.795-26.466 34.157 34.157 75.59 44.826 119.963 44.826v-78.567a137.713 137.713 0 01-22.168-3.318zm-67.898-37.701c-18.737-19.265-33.026-45.806-38.832-80.641h-18.095c10.329 37.663 31.592 63.94 56.927 80.641z" />
          <path fill="#0f172a" d="M159.661 493.912c77.248 0 159.209-56.777 159.209-163.921V155.364c7.088 7.087 14.477 13.157 22.168 18.359 29.33 19.755 62.62 26.466 97.794 26.466v-63.525c-24.354-5.542-48.52-17.72-67.898-37.7-25.335-16.702-46.597-42.979-56.928-80.641H253.12v335.533c0 43.996-31.593 72.271-70.009 72.271-23.111 0-44.185-9.801-57.531-26.842-22.017-11.499-37.21-34.044-37.21-63.751 0-50.821 39.698-77.626 92.63-72.084v-68.388c-86.485.189-158.832 69.708-158.832 155.815 0 45.882 18.096 86.409 47.277 115.363 25.711 17.569 56.776 27.672 90.216 27.672z" />
        </g>
      </svg>
    );
  }
  if (n.includes('facebook')) {
    return (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );
};

// Popular Platforms Config — pure light theme styling, zero dark blobs
const POPULAR_SERVICES = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    idle: 'bg-emerald-50 text-emerald-600 border-emerald-200/90 hover:bg-emerald-100/70',
    active: 'bg-emerald-100 text-emerald-800 border-emerald-500 ring-2 ring-emerald-500/25',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    idle: 'bg-sky-50 text-sky-600 border-sky-200/90 hover:bg-sky-100/70',
    active: 'bg-sky-100 text-sky-800 border-sky-500 ring-2 ring-sky-500/25',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    idle: 'bg-pink-50 text-pink-600 border-pink-200/90 hover:bg-pink-100/70',
    active: 'bg-pink-100 text-pink-800 border-pink-500 ring-2 ring-pink-500/25',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    idle: 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200',
    active: 'bg-slate-200 text-slate-900 border-slate-400 ring-2 ring-slate-400/25',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    idle: 'bg-blue-50 text-blue-600 border-blue-200/90 hover:bg-blue-100/70',
    active: 'bg-blue-100 text-blue-800 border-blue-500 ring-2 ring-blue-500/25',
  },
];

// Custom Searchable Country Dropdown
function CountryDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const selected = COUNTRIES.find((c) => c.code === value) || COUNTRIES[0];

  const filtered = useMemo(() => {
    if (!search.trim()) return COUNTRIES;
    const q = search.toLowerCase().trim();
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [search]);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        setSearch('');
      }
    }
    if (open) {
      document.addEventListener('mousedown', onOutside);
      document.addEventListener('keydown', onKey);
    }
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 text-sm font-semibold transition-colors ${
          open
            ? 'border-primary bg-white text-slate-900 ring-4 ring-primary/10 dark:border-[#6fa8ff] dark:bg-white/5 dark:text-[#eef1f7] dark:ring-[#6fa8ff]/15'
            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-white dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:hover:border-white/20 dark:hover:bg-white/5'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <CountryFlag code={selected.code} name={selected.name} className="w-5 h-3.5" />
          <span className="truncate font-semibold">{selected.name}</span>
          <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-[#6b7386]">
            {selected.code}
          </span>
        </div>
        <svg
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-primary dark:text-[#8ab4ff]' : 'text-slate-400 dark:text-[#6b7386]'
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="animate-in fade-in zoom-in-95 absolute left-0 top-full z-40 mt-1.5 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)] duration-150 dark:border-white/9 dark:bg-[#0d111c] dark:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)]"
        >
          <div className="relative mb-2">
            <input
              type="text"
              autoFocus
              placeholder="Search country name or code…"
              aria-label="Search countries"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 dark:border-white/9 dark:bg-white/4 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff]"
            />
            <svg
              className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-[#6b7386]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto dark:divide-white/5">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 dark:text-[#6b7386]">
                No countries match &ldquo;{search}&rdquo;
              </div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  role="option"
                  aria-selected={value === c.code}
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                    setSearch('');
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    value === c.code
                      ? 'bg-blue-50 text-primary dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-[#c3cbdb] dark:hover:bg-white/5'
                  }`}
                >
                  <CountryFlag code={c.code} name={c.name} className="w-5 h-3.5" />
                  <span className="flex-1 truncate font-medium">{c.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400 dark:text-[#6b7386]">{c.code}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Custom Collapsible Service Dropdown
function ServiceDropdown({
  services,
  selectedService,
  onSelect,
  loading,
  disabled,
}: {
  services: OTPServiceItem[];
  selectedService: OTPServiceItem | null;
  onSelect: (svc: OTPServiceItem) => void;
  loading: boolean;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        setSearch('');
      }
    }
    if (open) {
      document.addEventListener('mousedown', onOutside);
      document.addEventListener('keydown', onKey);
    }
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const filtered = useMemo(() => {
    if (!search.trim()) return services;
    const q = search.toLowerCase().trim();
    return services.filter((s) => {
      const sname = String(s?.service_name ?? '').toLowerCase();
      const sid = String(s?.service_id ?? '').toLowerCase();
      return sname.includes(q) || sid.includes(q);
    });
  }, [services, search]);

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        disabled={disabled || loading}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 text-left transition-colors ${
          disabled || loading
            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-70 dark:border-white/[0.07] dark:bg-white/3 dark:text-[#6b7386]'
            : open
              ? 'border-primary bg-white text-slate-900 ring-4 ring-primary/10 dark:border-[#6fa8ff] dark:bg-white/5 dark:text-[#eef1f7] dark:ring-[#6fa8ff]/15'
              : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-white dark:border-white/9 dark:bg-white/3 dark:text-[#eef1f7] dark:hover:border-white/20 dark:hover:bg-white/5'
        }`}
      >
        {loading ? (
          <div className="flex items-center gap-2.5 py-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
            <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin dark:border-[#6fa8ff] dark:border-t-transparent" />
            <span>Loading available services…</span>
          </div>
        ) : selectedService ? (
          <div className="flex w-full min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-white/8 dark:bg-white/4 dark:text-[#c3cbdb]">
                <PlatformIcon name={selectedService.service_name} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  {selectedService.service_name}
                </p>
                <p className="truncate text-[11px] text-slate-400 dark:text-[#6b7386]">
                  Instant disposable SMS code
                </p>
              </div>
            </div>
            <span className="shrink-0 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-[#eef1f7]">
              {formatCurrency(Number(selectedService.price))}
            </span>
          </div>
        ) : (
          <span className="truncate text-sm font-medium text-slate-400 dark:text-[#6b7386]">
            Select or search a service e.g. WhatsApp, Telegram…
          </span>
        )}

        <svg
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 dark:text-[#6b7386] ${
            open ? 'rotate-180 text-primary dark:text-[#8ab4ff]' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="animate-in fade-in zoom-in-95 absolute left-0 top-full z-40 mt-1.5 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)] duration-150 dark:border-white/9 dark:bg-[#0d111c] dark:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)]"
        >
          <div className="relative mb-2">
            <input
              type="text"
              autoFocus
              placeholder="Search 500+ services…"
              aria-label="Search services"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 dark:border-white/9 dark:bg-white/4 dark:text-[#eef1f7] dark:placeholder:text-[#5f687c] dark:focus:border-[#6fa8ff]"
            />
            <svg
              className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-[#6b7386]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="max-h-60 divide-y divide-slate-100 overflow-y-auto dark:divide-white/5">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 dark:text-[#6b7386]">
                No services found for &ldquo;{search}&rdquo;
              </div>
            ) : (
              filtered.map((svc, idx) => {
                const isSelected =
                  selectedService &&
                  String(selectedService.service_id) === String(svc.service_id);
                return (
                  <button
                    key={`${svc.service_id}_${idx}`}
                    type="button"
                    role="option"
                    aria-selected={!!isSelected}
                    onClick={() => {
                      onSelect(svc);
                      setOpen(false);
                      setSearch('');
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl p-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-50 text-primary dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]'
                        : 'text-slate-800 hover:bg-slate-50 dark:text-[#eef1f7] dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 dark:border-white/8 dark:bg-white/4 dark:text-[#c3cbdb]">
                        <PlatformIcon name={svc.service_name} className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate text-xs font-semibold">{svc.service_name}</span>
                    </div>
                    <span className="ml-2 shrink-0 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">
                      {formatCurrency(Number(svc.price))}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function VirtualNumbersPage() {
  const { user, refreshUser } = useAuth();

  // Service availability gatekeeper
  const [isServiceActive, setIsServiceActive] = useState<boolean | null>(null);

  // Selector state
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [services, setServices] = useState<OTPServiceItem[]>([]);
  const [selectedService, setSelectedService] = useState<OTPServiceItem | null>(null);
  const [loadingServices, setLoadingServices] = useState(false);

  // Active Session and Modal state
  const [modalOrder, setModalOrder] = useState<OTPOrder | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRenting, setIsRenting] = useState(false);
  const [rentError, setRentError] = useState<string | null>(null);

  // Service drilldown options & server pools state
  const [options, setOptions] = useState<OTPServiceItem[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [selectedOption, setSelectedOption] = useState<OTPServiceItem | null>(null);

  // Synchronous double-click guard ref
  const isSubmittingRef = useRef(false);

  // Check if virtual number service is active globally
  useEffect(() => {
    otpApi.getStatus().then((res) => {
      if (res.data && typeof res.data.is_active === 'boolean') {
        setIsServiceActive(res.data.is_active);
      } else {
        setIsServiceActive(true);
      }
    }).catch(() => {
      setIsServiceActive(true);
    });
  }, []);

  // Step 1: When country changes, fetch services for that country
  useEffect(() => {
    if (isServiceActive === false) return;
    let isMounted = true;
    const loadServices = async () => {
      setLoadingServices(true);
      setSelectedService(null); // Reset service when country changes so user explicitly selects
      setRentError(null);
      try {
        const token = getToken() || undefined;
        const res = await otpApi.getServices(selectedCountry, 'global', undefined, token);
        if (isMounted && res.data?.services) {
          const list = Array.isArray(res.data.services) ? res.data.services : [];
          setServices(list);
          setSelectedService(null);
        }
      } catch (err) {
        console.error('Error fetching OTP services:', err);
      } finally {
        if (isMounted) setLoadingServices(false);
      }
    };
    loadServices();
    return () => {
      isMounted = false;
    };
  }, [selectedCountry, isServiceActive]);

  // Toggle or select popular platform
  const handlePopularClick = (pId: string) => {
    const currentId = String(selectedService?.service_id ?? '').toLowerCase();
    const currentName = String(selectedService?.service_name ?? '').toLowerCase();

    // Toggle off if already selected (allows unclicking)
    if (currentId === pId.toLowerCase() || currentName.includes(pId.toLowerCase())) {
      setSelectedService(null);
      setRentError(null);
      return;
    }

    // Match service in available list for current country
    const matched = services.find((s) => {
      const sid = String(s?.service_id ?? '').toLowerCase();
      const sname = String(s?.service_name ?? '').toLowerCase();
      return sid === pId.toLowerCase() || sname.includes(pId.toLowerCase());
    });

    if (matched) {
      setSelectedService(matched);
      setRentError(null);
    } else {
      setRentError(`This platform is not available for ${selectedCountry}. Please select another service or country.`);
    }
  };

  // Fetch available route / pool options when service is selected
  useEffect(() => {
    if (!selectedService) {
      setOptions([]);
      setSelectedOption(null);
      return;
    }
    const service = selectedService;
    let isMounted = true;
    const loadOptions = async () => {
      setLoadingOptions(true);
      try {
        const token = getToken() || undefined;
        const res = await otpApi.getServices(selectedCountry, 'global', String(service.service_id), token);
        if (isMounted && res.data?.services) {
          const list = Array.isArray(res.data.services) ? res.data.services : [];
          if (list.length > 0) {
            setOptions(list);
            setSelectedOption(list[0]);
          } else {
            setOptions([service]);
            setSelectedOption(service);
          }
        } else if (isMounted) {
          setOptions([service]);
          setSelectedOption(service);
        }
      } catch (err) {
        console.error('Error fetching service options:', err);
        if (isMounted) {
          setOptions([service]);
          setSelectedOption(service);
        }
      } finally {
        if (isMounted) setLoadingOptions(false);
      }
    };
    loadOptions();
    return () => {
      isMounted = false;
    };
  }, [selectedCountry, selectedService]);

  const activeItem = selectedOption || selectedService;
  const currentPrice = activeItem ? Number(activeItem.price) : 0;

  // Buy number action with synchronous rapid double-click guard
  const handleRent = async () => {
    if (isSubmittingRef.current || isRenting || !selectedService) return;
    isSubmittingRef.current = true;
    setIsRenting(true);
    setRentError(null);

    const activePool = selectedOption?.pool_id;
    const activeProvider = selectedOption?.provider || 'global';

    try {
      const token = getToken() || undefined;
      const res = await otpApi.rentNumber(
        {
          country: selectedCountry,
          service: String(selectedService.service_id),
          service_name: String(selectedService.service_name || selectedService.service_id),
          provider: activeProvider,
          pool: activePool || undefined,
        },
        token
      );

      if (res.error) {
        setRentError(res.error);
      } else if (res.data?.order) {
        setModalOrder(res.data.order);
        setIsModalOpen(true);
        refreshUser();
      }
    } catch (err: unknown) {
      setRentError((err as { message?: string })?.message || 'Failed to buy virtual number.');
    } finally {
      isSubmittingRef.current = false;
      setIsRenting(false);
    }
  };

  const handleOrderUpdated = (updated: OTPOrder) => {
    setModalOrder(updated);
    if (updated.status !== 'PENDING') {
      refreshUser();
    }
  };

  const userBalance = Number(user?.balance || 0);
  const hasEnoughFunds = userBalance >= currentPrice;

  if (isServiceActive === false) {
    return (
      <div className="animate-in fade-in mx-auto max-w-lg space-y-5 px-4 py-20 text-center duration-200">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-[#eef1f7]">
          Service temporarily unavailable
        </h2>
        <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-[#8a94a8]">
          Virtual Numbers and SMS verification services are currently undergoing maintenance or have been disabled by the administrator. Please check back shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in mx-auto max-w-4xl space-y-6 pb-16 duration-200 text-slate-900 dark:text-[#eef1f7]">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">
              Virtual numbers &amp; SMS verification
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse dark:bg-[#3ee6b4]" />
              Live
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-[#8a94a8]">
            Instant numbers to receive SMS OTP codes for WhatsApp, Telegram, Google, OpenAI and 500+ services.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs sm:self-auto dark:border-white/[0.07] dark:bg-[#0d111c]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
            Balance
          </span>
          <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap dark:text-[#eef1f7]">
            {formatCurrency(userBalance)}
          </span>
          <Link
            href="/dashboard/wallet"
            className="ml-1 inline-flex h-7 shrink-0 items-center rounded-lg bg-primary px-2.5 text-[11px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover"
          >
            Top up
          </Link>
        </div>
      </div>

      <DashboardPromoBanner />

      {/* Buying card */}
      <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-white/[0.07] dark:bg-[#0d111c]">
        {/* Step 1 */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
              1. Select country
            </label>
            <span className="text-[11px] font-medium text-slate-400 dark:text-[#6b7386]">Required first</span>
          </div>
          <CountryDropdown value={selectedCountry} onChange={setSelectedCountry} />
        </div>

        {/* Step 2 */}
        <div className="mb-6">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
              2. Popular platforms
            </label>
            <span className="text-[11px] font-medium text-slate-400 dark:text-[#6b7386]">Click to select or clear</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {POPULAR_SERVICES.map((p) => {
              const isSelected =
                String(selectedService?.service_id ?? '').toLowerCase() === p.id.toLowerCase() ||
                String(selectedService?.service_name ?? '').toLowerCase().includes(p.id.toLowerCase());
              return (
                <button
                  key={p.id}
                  type="button"
                  title={isSelected ? `Selected: ${p.name} (click to deselect)` : p.name}
                  aria-label={p.name}
                  aria-pressed={isSelected}
                  disabled={loadingServices}
                  onClick={() => handlePopularClick(p.id)}
                  className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected ? p.active : p.idle
                  }`}
                >
                  <PlatformIcon name={p.name} className="h-5 w-5 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3 */}
        <div className="mb-6">
          <label className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
            3. Choose a service
          </label>
          <ServiceDropdown
            services={services}
            selectedService={selectedService}
            onSelect={setSelectedService}
            loading={loadingServices}
            disabled={loadingServices}
          />
        </div>

        {/* Step 4 */}
        {selectedService && (
          <div className="animate-in fade-in mb-6 duration-200">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">
                4. Available routes
              </label>
              <span className="text-[11px] font-medium text-slate-400 dark:text-[#6b7386]">
                {loadingOptions
                  ? 'Checking server pools…'
                  : `${options.length} ${options.length === 1 ? 'option' : 'options'} available`}
              </span>
            </div>

            {loadingOptions ? (
              <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500 dark:border-white/[0.07] dark:bg-[#121828]/70 dark:text-[#8a94a8]">
                <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin dark:border-[#6fa8ff] dark:border-t-transparent" />
                <span>Loading available routes for {selectedService.service_name}…</span>
              </div>
            ) : options.length > 0 ? (
              <div className={`grid gap-3 ${options.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                {options.map((opt, idx) => {
                  const optKey = opt.pool_id || String(idx);
                  const isSelected = selectedOption
                    ? (selectedOption.pool_id ? selectedOption.pool_id === opt.pool_id : selectedOption.service_id === opt.service_id && idx === 0)
                    : idx === 0;
                  const optPrice = Number(opt.price);

                  return (
                    <button
                      key={optKey}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedOption(opt)}
                      className={`relative cursor-pointer rounded-xl border p-3.5 text-left transition-all duration-200 ${
                        isSelected
                          ? 'border-primary bg-blue-50/70 ring-2 ring-primary/15 dark:border-[#6fa8ff] dark:bg-[#3d6bff]/12 dark:ring-[#6fa8ff]/20'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white dark:border-white/[0.07] dark:bg-[#121828]/70 dark:hover:border-white/20 dark:hover:bg-white/4'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 dark:border-white/8 dark:bg-white/4 dark:text-[#c3cbdb]">
                            <PlatformIcon name={selectedService.service_name} className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">
                            {opt.pool_name || `Server route #${idx + 1}`}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
                          Auto-refund
                        </span>
                      </div>

                      <div className="mt-2 flex items-baseline justify-between border-t border-slate-200/70 pt-2 dark:border-white/[0.07]">
                        <span className="font-mono text-base font-semibold text-slate-900 tabular-nums sm:text-lg dark:text-[#eef1f7]">
                          {formatCurrency(optPrice)}
                        </span>
                        <span
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            isSelected
                              ? 'bg-primary text-white dark:bg-[#3d6bff]'
                              : 'border border-slate-200 bg-white text-slate-600 dark:border-white/8 dark:bg-white/4 dark:text-[#a6b0c3]'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Select'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        )}

        {/* Price tag */}
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#121828]/70">
          <div>
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
              Total charge
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-400 dark:text-[#6b7386]">
              {activeItem ? `${activeItem.service_name} · ${selectedCountry}` : 'Select a service to see the price'}
            </span>
          </div>
          <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-[#eef1f7]">
            {formatCurrency(currentPrice)}
          </span>
        </div>

        {/* Buy button */}
        <button
          onClick={handleRent}
          disabled={isRenting || !selectedService || !hasEnoughFunds || loadingServices || loadingOptions}
          className={`w-full cursor-pointer rounded-xl py-3.5 text-sm font-semibold tracking-wide transition-all ${
            !selectedService || !hasEnoughFunds
              ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-white/6 dark:text-[#6b7386]'
              : isRenting || loadingOptions
                ? 'cursor-wait bg-primary/80 text-white'
                : 'bg-primary text-white shadow-sm hover:bg-primary-hover active:scale-[0.99]'
          }`}
        >
          {isRenting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />
              <span>Reserving virtual number…</span>
            </span>
          ) : loadingOptions ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />
              <span>Checking route availability…</span>
            </span>
          ) : !selectedService ? (
            'Please select a service above'
          ) : !hasEnoughFunds ? (
            `Insufficient balance (${formatCurrency(userBalance)} of ${formatCurrency(currentPrice)})`
          ) : (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span>Buy {selectedService.service_name} · {formatCurrency(currentPrice)}</span>
            </span>
          )}
        </button>

        <div className="mt-3.5 flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse dark:bg-[#3ee6b4]" />
            100% auto-refunded if no SMS arrives
          </span>
        </div>

        {rentError && (
          <p role="alert" className="mt-3 text-center text-xs font-semibold text-rose-600 dark:text-[#ff8c84]">
            {rentError}
          </p>
        )}
      </div>

      <OtpVerificationModal
        order={modalOrder}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpdate={handleOrderUpdated}
      />
    </div>
  );
}
