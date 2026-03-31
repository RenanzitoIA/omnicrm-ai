const DDI_PAIS: Record<string, { pais: string; idioma: string }> = {
  '55': { pais: 'Brasil', idioma: 'pt-BR' },
  '1': { pais: 'Estados Unidos', idioma: 'en-US' },
  '1CA': { pais: 'Canada', idioma: 'en-CA' },
  '44': { pais: 'Reino Unido', idioma: 'en-GB' },
  '49': { pais: 'Alemanha', idioma: 'de-DE' },
  '33': { pais: 'França', idioma: 'fr-FR' },
  '34': { pais: 'Espanha', idioma: 'es-ES' },
  '39': { pais: 'Itália', idioma: 'it-IT' },
  '31': { pais: 'Países Baixos', idioma: 'nl-NL' },
  '41': { pais: 'Suíça', idioma: 'de-CH' },
  '43': { pais: 'Áustria', idioma: 'de-AT' },
  '46': { pais: 'Suécia', idioma: 'sv-SE' },
  '47': { pais: 'Noruega', idioma: 'nb-NO' },
  '45': { pais: 'Dinamarca', idioma: 'da-DK' },
  '358': { pais: 'Finlândia', idioma: 'fi-FI' },
  '32': { pais: 'Bélgica', idioma: 'nl-BE' },
  '351': { pais: 'Portugal', idioma: 'pt-PT' },
  '244': { pais: 'Angola', idioma: 'pt-AO' },
  '258': { pais: 'Moçambique', idioma: 'pt-MZ' },
  '244AO': { pais: 'Moçambique', idioma: 'pt-MZ' },
  '593': { pais: 'Equador', idioma: 'es-EC' },
  '51': { pais: 'Peru', idioma: 'es-PE' },
  '54': { pais: 'Argentina', idioma: 'es-AR' },
  '56': { pais: 'Chile', idioma: 'es-CL' },
  '57': { pais: 'Colômbia', idioma: 'es-CO' },
  '58': { pais: 'Venezuela', idioma: 'es-VE' },
  '591': { pais: 'Bolívia', idioma: 'es-BO' },
  '595': { pais: 'Paraguai', idioma: 'es-PY' },
  '598': { pais: 'Uruguai', idioma: 'es-UY' },
  '502': { pais: 'Guatemala', idioma: 'es-GT' },
  '503': { pais: 'El Salvador', idioma: 'es-SV' },
  '504': { pais: 'Honduras', idioma: 'es-HN' },
  '505': { pais: 'Nicarágua', idioma: 'es-NI' },
  '506': { pais: 'Costa Rica', idioma: 'es-CR' },
  '507': { pais: 'Panamá', idioma: 'es-PA' },
  '52': { pais: 'México', idioma: 'es-MX' },
  '81': { pais: 'Japão', idioma: 'ja-JP' },
  '82': { pais: 'Coreia do Sul', idioma: 'ko-KR' },
  '86': { pais: 'China', idioma: 'zh-CN' },
  '91': { pais: 'Índia', idioma: 'hi-IN' },
  '92': { pais: 'Paquistão', idioma: 'ur-PK' },
  '62': { pais: 'Indonésia', idioma: 'id-ID' },
  '66': { pais: 'Tailândia', idioma: 'th-TH' },
  '84': { pais: 'Vietnã', idioma: 'vi-VN' },
  '90': { pais: 'Turquia', idioma: 'tr-TR' },
  '971': { pais: 'Emirados Árabes Unidos', idioma: 'ar-AE' },
  '966': { pais: 'Arábia Saudita', idioma: 'ar-SA' },
  '20': { pais: 'Egito', idioma: 'ar-EG' },
  '27': { pais: 'África do Sul', idioma: 'en-ZA' },
  '234': { pais: 'Nigéria', idioma: 'en-NG' },
  '254': { pais: 'Quênia', idioma: 'sw-KE' },
};

const DDD_ESTADOS_BRASIL: Record<string, string> = {
  '11': 'São Paulo - SP',
  '12': 'São Paulo - SP',
  '13': 'São Paulo - SP',
  '14': 'São Paulo - SP',
  '15': 'São Paulo - SP',
  '16': 'São Paulo - SP',
  '17': 'São Paulo - SP',
  '18': 'São Paulo - SP',
  '19': 'São Paulo - SP',
  '21': 'Rio de Janeiro - RJ',
  '22': 'Rio de Janeiro - RJ',
  '24': 'Rio de Janeiro - RJ',
  '27': 'Espírito Santo - ES',
  '28': 'Espírito Santo - ES',
  '31': 'Minas Gerais - MG',
  '32': 'Minas Gerais - MG',
  '33': 'Minas Gerais - MG',
  '34': 'Minas Gerais - MG',
  '35': 'Minas Gerais - MG',
  '37': 'Minas Gerais - MG',
  '38': 'Minas Gerais - MG',
  '41': 'Paraná - PR',
  '42': 'Paraná - PR',
  '43': 'Paraná - PR',
  '44': 'Paraná - PR',
  '45': 'Paraná - PR',
  '46': 'Paraná - PR',
  '47': 'Santa Catarina - SC',
  '48': 'Santa Catarina - SC',
  '49': 'Santa Catarina - SC',
  '51': 'Rio Grande do Sul - RS',
  '53': 'Rio Grande do Sul - RS',
  '54': 'Rio Grande do Sul - RS',
  '55': 'Rio Grande do Sul - RS',
  '61': 'Distrito Federal - DF',
  '62': 'Goiás - GO',
  '63': 'Tocantins - TO',
  '64': 'Goiás - GO',
  '65': 'Mato Grosso - MT',
  '66': 'Mato Grosso - MT',
  '67': 'Mato Grosso do Sul - MS',
  '68': 'Acre - AC',
  '69': 'Rondônia - RO',
  '71': 'Bahia - BA',
  '73': 'Bahia - BA',
  '74': 'Bahia - BA',
  '75': 'Bahia - BA',
  '77': 'Bahia - BA',
  '79': 'Sergipe - SE',
  '81': 'Pernambuco - PE',
  '82': 'Alagoas - AL',
  '83': 'Paraíba - PB',
  '84': 'Rio Grande do Norte - RN',
  '85': 'Ceará - CE',
  '86': 'Piauí - PI',
  '87': 'Pernambuco - PE',
  '88': 'Ceará - CE',
  '89': 'Piauí - PI',
  '91': 'Pará - PA',
  '92': 'Amazonas - AM',
  '93': 'Pará - PA',
  '94': 'Pará - PA',
  '95': 'Roraima - RR',
  '96': 'Amapá - AP',
  '97': 'Amazonas - AM',
  '98': 'Maranhão - MA',
  '99': 'Maranhão - MA',
};

interface LocalizacaoResult {
  ddi: string;
  ddd?: string;
  pais: string;
  estado?: string;
  idioma: string;
}

export function extrairLocalizacao(telefone: string): LocalizacaoResult | null {
  if (!telefone) return null;

  const numeros = telefone.replace(/\D/g, '');
  
  let ddi = '';
  let ddd = '';
  let numero = numeros;

  if (numeros.startsWith('55') && numeros.length >= 3) {
    ddi = '55';
    ddd = numeros.substring(2, 4);
    numero = numeros.substring(4);
  } else if (numeros.startsWith('1') && numeros.length >= 3) {
    ddi = '1';
    ddd = numeros.substring(1, 3);
    numero = numeros.substring(3);
  } else if (numeros.length >= 3) {
    const ddi3 = numeros.substring(0, 3);
    if (DDI_PAIS[ddi3]) {
      ddi = ddi3;
      ddd = numeros.substring(3, 5);
      numero = numeros.substring(5);
    } else {
      ddi = numeros.substring(0, 2);
      ddd = numeros.substring(2, 4);
      numero = numeros.substring(4);
    }
  } else {
    return null;
  }

  const infoPais = DDI_PAIS[ddi] || { pais: 'Desconhecido', idioma: 'en-US' };

  let estado: string | undefined;
  if (ddi === '55' && ddd && DDD_ESTADOS_BRASIL[ddd]) {
    estado = DDD_ESTADOS_BRASIL[ddd];
  }

  return {
    ddi,
    ddd: ddd || undefined,
    pais: infoPais.pais,
    estado,
    idioma: infoPais.idioma
  };
}

export function formatarTelefone(telefone: string, ddi: string): string {
  const numeros = telefone.replace(/\D/g, '');
  
  if (ddi === '55') {
    if (numeros.length === 10) {
      return `(${numeros.substring(0, 2)}) ${numeros.substring(2, 6)}-${numeros.substring(6)}`;
    } else if (numeros.length === 11) {
      return `(${numeros.substring(0, 2)}) ${numeros.substring(2, 7)}-${numeros.substring(7)}`;
    }
  }
  
  return numeros;
}