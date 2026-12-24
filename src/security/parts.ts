import type { Part } from './PartsTour'
import overwatchBody from '../assets/security/overwatch-body.webp'
import overwatchCamera from '../assets/security/overwatch-camera.webp'
import overwatchGround from '../assets/security/overwatch-ground.webp'
import overwatchLift from '../assets/security/overwatch-lift.webp'
import overwatchWing from '../assets/security/overwatch-wing.webp'
import responseCamera from '../assets/security/response-camera.webp'
import responseFlight from '../assets/security/response-flight.webp'
import responseFrame from '../assets/security/response-frame.webp'
import responseMotor from '../assets/security/response-motor.webp'
import responsePower from '../assets/security/response-power.webp'

export const overwatchParts: Part[] = [
  {
    name: 'Lift motors and propellers',
    title: 'Straight up, like a drone.',
    body: 'Four motors with two-blade propellers sit along the booms and lift the aircraft off the spot. Once it is moving, a propeller at the tail takes over.',
    image: overwatchLift,
    alt: 'Close-up of an Overwatch lift motor and its two-blade propeller',
    focus: '55% 50%',
  },
  {
    name: 'Solar wing',
    title: 'A wing that helps power itself.',
    body: 'Long wings carry the weight in cruise, so the lift motors can rest. Solar cells along the top add energy while the sun is up.',
    image: overwatchWing,
    alt: 'Solar cells along the top of the Overwatch wing',
    focus: '50% 50%',
  },
  {
    name: 'Camera turret',
    title: 'Eyes that turn on their own.',
    body: 'The camera hangs below the nose in its own turret. It pans and tilts separately from the aircraft, so it can stay on one place while Overwatch flies past.',
    image: overwatchCamera,
    alt: 'Camera turret under the nose of Overwatch',
    focus: '88% 50%',
  },
  {
    name: 'Airframe',
    title: 'Two booms, one clear body.',
    body: 'Twin booms carry the lift motors and the tail. That leaves the body free for the battery, electronics and camera.',
    image: overwatchBody,
    alt: 'Overwatch from above and behind, showing its wing, twin booms and tail',
    focus: '50% 50%',
  },
  {
    name: 'Landing legs',
    title: 'Lands on its own legs.',
    body: 'Because it comes down as it went up, a flat patch of ground is all it needs. The legs keep the camera turret clear.',
    image: overwatchGround,
    alt: 'Overwatch standing on tarmac on its landing legs',
    focus: '55% 50%',
  },
]

export const responseParts: Part[] = [
  {
    name: 'Motors and propellers',
    title: 'Four motors do all the steering.',
    body: 'Each arm ends in a brushless motor with a three-blade propeller. Response climbs, turns and holds still by changing their speed, so there is very little to wear out.',
    image: responseMotor,
    alt: 'Close-up of a Response motor and its three-blade propeller',
    focus: '60% 50%',
  },
  {
    name: 'Camera',
    title: "A pilot's view from the nose.",
    body: 'A forward camera sends live video to the pilot. It is tilted up, so it looks ahead when the aircraft leans into speed, and side plates protect it.',
    image: responseCamera,
    alt: 'Close-up of the camera at the front of Response',
    focus: '85% 50%',
  },
  {
    name: 'Battery and antennas',
    title: 'Power on top, signal at the back.',
    body: 'The battery is strapped on top, where it is quick to reach and swap. The video antennas stand clear of the frame at the tail.',
    image: responsePower,
    alt: 'Rear of Response with its strapped battery, power connector and antennas',
    focus: '50% 50%',
  },
  {
    name: 'Frame',
    title: 'Made to be repaired.',
    body: 'Four separate arms are bolted between two plates. If one breaks, you replace that arm, not the whole aircraft.',
    image: responseFrame,
    alt: 'Response from above, showing its four arms',
    focus: '50% 50%',
  },
  {
    name: 'In the air',
    title: 'Small, light and quick to launch.',
    body: 'Overwatch spots something from above. Response goes to take a closer look.',
    image: responseFlight,
    alt: 'Response in flight over green hills',
    focus: '50% 50%',
  },
]
