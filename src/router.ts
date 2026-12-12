import { createRouter, createWebHistory } from 'vue-router'
import AlbumView from './views/AlbumView.vue'
import ChallengesView from './views/ChallengesView.vue'
import ChallengeView from './views/ChallengeView.vue'
import GlobalRankingView from './views/GlobalRankingView.vue'
import HomeView from './views/HomeView.vue'
import RankingView from './views/RankingView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/album/:albumId', name: 'album', component: AlbumView, props: true },
    { path: '/mon-classement', name: 'ranking', component: RankingView },
    { path: '/classement-general', name: 'global-ranking', component: GlobalRankingView },
    { path: '/defis', name: 'challenges', component: ChallengesView },
    { path: '/defis/:slug', name: 'challenge', component: ChallengeView, props: true },
  ],
})
