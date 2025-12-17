import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../components/HomePage.vue'
import TetrisPage from '../pages/TetrisPage.vue'
import SnakePage from '../pages/SnakePage.vue'
import MineSweeperPage from '../pages/MineSweeperPage.vue'
import SpiderSolitairePage from '../pages/SpiderSolitairePage.vue'
import BreakoutPage from '../pages/BreakoutPage.vue'
import Game2048Page from '../pages/Game2048Page.vue'
import BlackjackPage from '../pages/BlackjackPage.vue'
import SudokuPage from '../pages/SudokuPage.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage
  },
  {
    path: '/tetris',
    name: 'Tetris',
    component: TetrisPage
  },
  {
    path: '/snake',
    name: 'Snake',
    component: SnakePage
  },
  {
    path: '/minesweeper',
    name: 'MineSweeper',
    component: MineSweeperPage
  },
  {
    path: '/spider',
    name: 'SpiderSolitaire',
    component: SpiderSolitairePage
  },
  {
    path: '/breakout',
    name: 'Breakout',
    component: BreakoutPage
  },
  {
    path: '/2048',
    name: 'Game2048',
    component: Game2048Page
  },
  {
    path: '/blackjack',
    name: 'Blackjack',
    component: BlackjackPage
  },
  {
    path: '/sudoku',
    name: 'Sudoku',
    component: SudokuPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router