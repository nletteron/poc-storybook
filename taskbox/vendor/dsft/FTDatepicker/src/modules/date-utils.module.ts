export default {
  /**
   * Convertit une chaîne qui peut ne pas avoir le bon format en Date
   * @param dateString Chaîne à transformer
   * @returns Objet Date correspondant à la chaîne
   */
  stringToDate: function (dateString: string): Date | null {
    // Vérifie le format avec une expression régulière
    const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = regex.exec(dateString);
    if (!match) return null;

    const day = Number.parseInt(match[1], 10);
    const month = Number.parseInt(match[2], 10);
    const year = Number.parseInt(match[3], 10);

    // Crée un objet Date avec les valeurs fournies
    const date = new Date(year, month - 1, day);

    // Vérifie que l'objet Date correspond exactement aux valeurs fournies
    if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
      return null;
    }

    return date;
  },

  /**
   * Convertit une chaîne au format jj/mm/aaaa en Date
   * @param dateString Chaîne au format jj/mm/aaaa
   * @returns Objet Date correspondant à la chaîne
   */
  perfectStringToDate(dateString: string): Date {
    const parts = dateString.split("/");
    return new Date(Number.parseInt(parts[2]), Number.parseInt(parts[1]) - 1, Number.parseInt(parts[0]));
  },

  /**
   * Convertit une date au format Mois AAAA (ex: Janvier 2026)
   * @param date Date à afficher
   * @returns La date au format Mois AAAA
   */
  dateToMonthAndYear(date: Date): string {
    const options = {
      year: "numeric",
      month: "long",
    };
    // @ts-ignore
    const lowerCaseDate = date.toLocaleDateString("fr-FR", options);
    return lowerCaseDate.charAt(0).toUpperCase() + lowerCaseDate.slice(1);
  },

  isSameDay: function (day1: Date, day2: Date) {
    return day1.getFullYear() == day2.getFullYear() && day1.getMonth() == day2.getMonth() && day1.getDate() == day2.getDate();
  },

  isToday(day: Date) {
    return this.isSameDay(day, new Date());
  },

  isNotSameMonth: function (day1: Date, day2: Date) {
    return day1.getFullYear() != day2.getFullYear() || day1.getMonth() != day2.getMonth();
  },

  isValid(dateString: string) {
    return this.stringToDate(dateString) !== null;
  },

  /** Retourne le nombre de jours dans un mois */
  getDaysInMonth(year: number, month: number): number {
    // Le troisième paramètre est à 0 pour obtenir le dernier jour du mois
    return new Date(year, month + 1, 0).getDate();
  },
};
