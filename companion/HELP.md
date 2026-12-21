# AVMATRIX Shark

## Configuration

Add an AVMATRIX Shark connection in Companion and enter the settings for the switcher's web interface.

- **Target IP** is the switcher's IP address. The default is `192.168.1.100`.
- **Target Port** is the HTTP port. The default is `80`.
- **Username** defaults to `admin`.
- **Password** is the password you use to sign in to the web interface.

Save the connection. Companion reads the switcher's system settings and updates the available outputs automatically.

## Actions

- **Sync** refreshes the device state, feedbacks and variables.
- **Source** selects the preview (PVW) or program (PGM) source.
- **Switch** controls CUT, AUTO, fade to black (FTB), the T-bar and the AUX input.
- **Transition** selects WIPE1, WIPE2, WIPE3, MIX or DIP and controls inversion (INV).
- **KEY** sets the on-air state of KEY1, KEY2, KEY3, DSK or LOGO.
- **Audio** controls mute, channel enable, volume and audio follow video (AFV). Use Hold Volume for continuous adjustment or All AFV to enable AFV on all inputs.
- **Stream** starts, stops or toggles streaming on channels 1?3.
- **Record** starts recording when **Enable** is checked and stops recording when it is unchecked.
- **Output** routes a view to HDMI1, SDI3, SDI4, Stream or UVC. Depending on the hardware, HDMI2, HDMIMV and LCD may also be available. The LCD offers PGM and Multi View.

## Troubleshooting

- **Connection failure** ? Check the IP address and port. Confirm that you can open the web interface from the Companion computer. The module retries a failed connection after five seconds.
- **Authentication failure** ? Verify the username and password in the web interface, then update and save the connection settings.
- **Stale feedbacks or variables** ? Run the **Sync** action. If the event stream disconnects, the module retries after five seconds. Check the Companion log for connection errors.
