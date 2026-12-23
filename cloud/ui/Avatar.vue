<script setup>
import {icons,pixels} from './lights.mjs'
import {seats} from './family.js'
defineProps(['n'])
</script>
<template><svg viewBox="-2 -2 13 13" width="32" height="32" shape-rendering="crispEdges" :aria-label="seats[n].name"><g fill="currentColor" v-html="pixels(icons[seats[n].avatar])"/></svg></template>
