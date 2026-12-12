import { createRouter, createWebHistory } from 'vue-router'
import AlbumView from './views/AlbumView.vue'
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
  ],
})
