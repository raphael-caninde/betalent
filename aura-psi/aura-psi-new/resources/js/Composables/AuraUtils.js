export const complexFormatDate = (date, showTime = false, showWeekDay = true, splitter = "-") => {
    if (!date) return "Data inválida";
  
    let d;
  
    if (showTime) {
        d = new Date(date);
    } else {
        const [year, month, day] = date.split(splitter);
        d = new Date(`${year}-${month}-${day}T00:00:00`);
    }
  
    const options = {
        weekday: "long",
        day: "2-digit", 
        month: "2-digit",
        year: "numeric",
        ...(showTime && { hour: "2-digit", minute: "2-digit", hour12: false }),
    };
  
    const formattedDate = d.toLocaleDateString("pt-BR", options);
  
    const weekdayMap = {
        "domingo": "Domingo",
        "segunda-feira": "Segunda",
        "terça-feira": "Terça",
        "quarta-feira": "Quarta",
        "quinta-feira": "Quinta",
        "sexta-feira": "Sexta",
        "sábado": "Sábado",
    };
  
    const [weekday, ...rest] = formattedDate.split(", ");
  
    if(showWeekDay){
        return `${weekdayMap[weekday.toLowerCase()] || weekday}, ${rest.join(" às ")}`;
    }
  
    return rest.join(" às ");
};

export function formatDate(rawDate, withHours)  {
    if (!rawDate) {
        return '';
    }
    
    // Handle both "YYYY-MM-DD HH:MM:SS" and "YYYY-MM-DD" formats
    // Also handle ISO format like "2024-12-01T00:00:00.000000Z"
    let dateOnly = rawDate;
    let timeOnly = null;
    
    // Check if it's an ISO datetime format
    if (rawDate.includes('T')) {
        dateOnly = rawDate.split('T')[0];
        if (withHours) {
            const timePart = rawDate.split('T')[1];
            timeOnly = timePart.split('.')[0]; // Remove milliseconds and Z
        }
    } else if (rawDate.includes(' ')) {
        // Standard "YYYY-MM-DD HH:MM:SS" format
        [dateOnly, timeOnly] = rawDate.split(' ');
    }
    
    const [year, month, day] = dateOnly.split('-');

    if(withHours && timeOnly){
        return `${day}/${month}/${year}, às ${timeOnly.slice(0, 5)}`;
    }

    return `${day}/${month}/${year}`;
}

export function getDayName(date) {
    const [year, month, day] = date.split('-');
    const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
}

export const formatMoney = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export const getBrazilianTimezoneOffset = new Date().getTimezoneOffset() / 60;

// export const formatDate = (date, options = {}) => {
//     const {
//         showTime = false,
//         showWeekDay = false,
//         format = 'default',
//         splitter = '-'
//     } = options;

//     if (!date) return "Data inválida";

//     let d;
    
//     // Tratamento para diferentes formatos de entrada
//     if (typeof date === 'string') {
//         if (showTime) {
//             d = new Date(date);
//         } else {
//             const [datePart, timePart] = date.split(' ');
//             const [year, month, day] = datePart.split(splitter);
//             d = new Date(`${year}-${month}-${day}T${timePart || '00:00:00'}`);
//         }
//     } else {
//         d = new Date(date);
//     }

//     // Se for formato simples (dd/mm/yyyy)
//     if (format === 'simple') {
//         const day = d.getDate().toString().padStart(2, '0');
//         const month = (d.getMonth() + 1).toString().padStart(2, '0');
//         const year = d.getFullYear();
        
//         if (showTime) {
//             const time = d.toTimeString().slice(0, 5);
//             return `${day}/${month}/${year}, às ${time}`;
//         }
//         return `${day}/${month}/${year}`;
//     }

//     // Para formato complexo (com dia da semana)
//     const dateOptions = {
//         weekday: showWeekDay ? "long" : undefined,
//         day: "2-digit",
//         month: "2-digit",
//         year: "numeric",
//         ...(showTime && { hour: "2-digit", minute: "2-digit", hour12: false }),
//     };

//     const formattedDate = d.toLocaleDateString("pt-BR", dateOptions);

//     const weekdayMap = {
//         "domingo": "Domingo",
//         "segunda-feira": "Segunda",
//         "terça-feira": "Terça",
//         "quarta-feira": "Quarta",
//         "quinta-feira": "Quinta",
//         "sexta-feira": "Sexta",
//         "sábado": "Sábado",
//     };

//     if (showWeekDay) {
//         const [weekday, ...rest] = formattedDate.split(", ");
//         return `${weekdayMap[weekday.toLowerCase()] || weekday}, ${rest.join(" às ")}`;
//     }

//     return formattedDate.split(", ").join(" às ");
// };

export const calculateDuration = (startTime, endTime) => {
    const start = new Date(`1970-01-01T${startTime}`);
    const end = new Date(`1970-01-01T${endTime}`);
  
    if (end < start) {
      end.setDate(end.getDate() + 1);
    }
  
    const diffInMs = end - start;
    const hours = Math.floor(diffInMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffInMs % (1000 * 60 * 60)) / (1000 * 60));
  
    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}min`;
    if (hours > 0) return `${hours}h`;
    return `${minutes}min`;
  };
  

export const config = {
    masked: false,
    prefix: '',
    suffix: '',
    thousands: ',',
    decimal: '.',
    precision: 2,
    disableNegative: false,
    disabled: false,
    min: null,
    max: null,
    allowBlank: false,
    minimumNumberOfCharacters: 0,
    shouldRound: true,
    focusOnRight: false,
}
