// Superseded by the global <KeyboardDoneBar /> (mounted once in the root layout),
// which shows a "Done" bar above the keyboard on every screen and both platforms.
//
// This is kept as a no-op so the existing `inputAccessoryViewID={INPUT_ACCESSORY_ID}`
// props on the form inputs still resolve without edits; rendering nothing here
// avoids a duplicate iOS accessory bar.
export const INPUT_ACCESSORY_ID = 'kidnutri-done'

export default function DoneAccessory() {
  return null
}
