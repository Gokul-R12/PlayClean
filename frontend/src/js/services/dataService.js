// Data Service Abstraction for Future Spring Boot REST API integration

import { sportsData } from '../data/sports.js';
import { lessonsData } from '../data/lessons.js';
import { quizzesData } from '../data/quizzes.js';
import { activitiesData } from '../data/activities.js';
import { badgesData } from '../data/badges.js';
import { mockProducts } from '../data/products.js';

export const dataService = {
  async getSports() {
    return Promise.resolve(sportsData);
  },

  async getSportById(id) {
    const sport = sportsData.find(s => s.id.toLowerCase() === id.toLowerCase());
    return Promise.resolve(sport || sportsData[0]);
  },

  async getLessons() {
    return Promise.resolve(lessonsData);
  },

  async getLessonById(id) {
    const lesson = lessonsData.find(l => l.id === id);
    return Promise.resolve(lesson);
  },

  async getQuizzes() {
    return Promise.resolve(quizzesData);
  },

  async getQuizById(id) {
    const quiz = quizzesData.find(q => q.id === id);
    return Promise.resolve(quiz);
  },

  async getActivities() {
    return Promise.resolve(activitiesData);
  },

  async getActivityById(id) {
    const activity = activitiesData.find(a => a.id === id);
    return Promise.resolve(activity);
  },

  async getBadges() {
    return Promise.resolve(badgesData);
  },

  async searchProducts(query) {
    if (!query) return Promise.resolve(mockProducts);
    const q = query.toLowerCase().trim();
    const results = mockProducts.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.substance.toLowerCase().includes(q)
    );
    return Promise.resolve(results);
  }
};
