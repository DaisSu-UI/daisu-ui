export type SliderValue = number | readonly [number, number];
export declare function sliderBounds(min: number, max: number, step: number): {
    min: number;
    max: number;
    step: number;
};
export declare function snapSliderValue(value: number, min: number, max: number, step: number): number;
export declare function normalizeSliderValue(value: SliderValue, min: number, max: number, step: number): SliderValue;
export declare function moveSliderValue(value: SliderValue, candidate: number, index: number, min: number, max: number, step: number): SliderValue;
export declare function sameSliderValue(first: SliderValue, second: SliderValue): boolean;
