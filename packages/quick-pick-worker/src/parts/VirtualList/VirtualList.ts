import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as Assert from '../Assert/Assert.ts'
import * as GetListHeight from '../GetListHeight/GetListHeight.ts'
import * as GetQuickPickFileIcons from '../GetQuickPickFileIcons/GetQuickPickFileIcons.ts'
import * as GetScrollBarSize from '../GetScrollBarSize/GetScrollBarSize.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'

export const create = ({
  headerHeight = 0,
  itemHeight,
  minimumSliderSize = 20,
}: {
  readonly itemHeight: number
  readonly headerHeight?: number
  readonly minimumSliderSize?: number
}): Pick<
  QuickPickState,
  | 'deltaY'
  | 'finalDeltaY'
  | 'focusedIndex'
  | 'headerHeight'
  | 'itemHeight'
  | 'items'
  | 'maxLineY'
  | 'minimumSliderSize'
  | 'minLineY'
  | 'scrollBarActive'
  | 'scrollBarHeight'
  | 'scrollBarPointerId'
  | 'scrollBarPointerOffsetY'
  | 'touchDifference'
  | 'touchOffsetY'
  | 'touchTimeStamp'
> => {
  return {
    deltaY: 0,
    finalDeltaY: 0,
    focusedIndex: -1,
    headerHeight,
    itemHeight,
    items: [],
    maxLineY: 0,
    minimumSliderSize,
    minLineY: 0,
    scrollBarActive: false,
    scrollBarHeight: 0,
    scrollBarPointerId: -1,
    scrollBarPointerOffsetY: 0,
    touchDifference: 0,
    touchOffsetY: 0,
    touchTimeStamp: 0,
  }
}

const getListHeight = (height: number, headerHeight: number): number => {
  if (headerHeight) {
    return height - headerHeight
  }
  return headerHeight
}

const clamp = (value: number, max: number): number => {
  return Math.min(Math.max(value, 0), max)
}

const getScrollBarHeight = (state: QuickPickState): number => {
  const { height, itemHeight, items, minimumSliderSize } = state
  const listHeight = GetListHeight.getListHeight(items.length, itemHeight, height)
  const contentHeight = items.length * itemHeight
  return GetScrollBarSize.getScrollBarSize(listHeight, contentHeight, minimumSliderSize)
}

const getScrollBarTop = (state: QuickPickState, scrollBarHeight: number): number => {
  const { deltaY, finalDeltaY, headerHeight, height } = state
  const scrollBarSize = height - headerHeight
  return ScrollBarFunctions.getScrollBarY(deltaY, finalDeltaY, scrollBarSize, scrollBarHeight)
}

const getRelativePointerY = (state: QuickPickState, clientY: number): number => {
  const { headerHeight, top } = state
  return clientY - top - headerHeight
}

export const setDeltaY = async (state: QuickPickState, deltaY: number, force = false): Promise<QuickPickState> => {
  Assert.object(state)
  Assert.number(deltaY)
  const { deltaY: currentDeltaY, fileIconCache: currentFileIconCache, headerHeight, height, itemHeight, items } = state
  const listHeight = getListHeight(height, headerHeight)
  const itemsLength = items.length
  const finalDeltaY = itemsLength * itemHeight - listHeight
  if (deltaY < 0) {
    deltaY = 0
  } else if (deltaY > finalDeltaY) {
    deltaY = Math.max(finalDeltaY, 0)
  }
  if (!force && currentDeltaY === deltaY) {
    return state
  }
  const minLineY = Math.round(deltaY / itemHeight)
  const maxLineY = minLineY + Math.round(listHeight / itemHeight)
  Assert.number(minLineY)
  Assert.number(maxLineY)
  const fileIconCache = force ? {} : currentFileIconCache
  const { icons, newFileIconCache } = await GetQuickPickFileIcons.getQuickPickFileIcons(items.slice(minLineY, maxLineY), fileIconCache)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- wrapCommand applies the returned state; icon loading does not change other fields
    ...state,
    deltaY,
    fileIconCache: newFileIconCache,
    icons,
    maxLineY,
    minLineY,
  }
}

export const handleWheel = async (state: QuickPickState, deltaMode: number, deltaY: number): Promise<QuickPickState> => {
  Assert.object(state)
  Assert.number(deltaMode)
  Assert.number(deltaY)
  const { deltaY: currentDeltaY } = state
  return setDeltaY(state, currentDeltaY + deltaY)
}

export const handleScrollBarPointerDown = async (state: QuickPickState, clientY: number, pointerId: number): Promise<QuickPickState> => {
  Assert.object(state)
  Assert.number(clientY)
  Assert.number(pointerId)
  const scrollBarHeight = getScrollBarHeight(state)
  if (scrollBarHeight <= 0) {
    return state
  }
  const scrollBarTop = getScrollBarTop(state, scrollBarHeight)
  const relativePointerY = getRelativePointerY(state, clientY)
  const scrollBarPointerOffsetY = clamp(relativePointerY - scrollBarTop, scrollBarHeight)
  const newState = {
    ...state,
    scrollBarActive: true,
    scrollBarPointerId: pointerId,
    scrollBarPointerOffsetY,
  }
  return handleScrollBarPointerMove(newState, clientY, pointerId)
}

export const handleScrollBarPointerMove = async (state: QuickPickState, clientY: number, pointerId: number): Promise<QuickPickState> => {
  Assert.object(state)
  Assert.number(clientY)
  Assert.number(pointerId)
  const { finalDeltaY, headerHeight, height, scrollBarActive, scrollBarPointerId, scrollBarPointerOffsetY } = state
  if (!scrollBarActive || scrollBarPointerId !== pointerId) {
    return state
  }
  const scrollBarHeight = getScrollBarHeight(state)
  const scrollBarSize = height - headerHeight
  const maxScrollBarTop = Math.max(scrollBarSize - scrollBarHeight, 0)
  const relativePointerY = getRelativePointerY(state, clientY) - scrollBarPointerOffsetY
  const scrollBarTop = clamp(relativePointerY, maxScrollBarTop)
  const deltaY = Math.round(ScrollBarFunctions.getDeltaY(scrollBarTop, finalDeltaY, scrollBarSize, scrollBarHeight))
  return setDeltaY(state, deltaY)
}

export const handleScrollBarPointerUp = (state: QuickPickState, pointerId: number): QuickPickState => {
  Assert.object(state)
  Assert.number(pointerId)
  const { scrollBarActive, scrollBarPointerId } = state
  if (!scrollBarActive || scrollBarPointerId !== pointerId) {
    return state
  }
  return {
    ...state,
    scrollBarActive: false,
    scrollBarPointerId: -1,
    scrollBarPointerOffsetY: 0,
  }
}
