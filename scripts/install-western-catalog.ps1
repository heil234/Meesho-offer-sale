$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$projectRoot = Split-Path -Parent $PSScriptRoot
$generatedRoot = 'C:\Users\aruns\.codex\generated_images\01a22baa-2c5d-7ef0-8b81-9dc9d1e5787b'
$sheets = @(
  'exec-5460b2e2-f309-42de-aad4-ce100d18d0dc.png',
  'exec-0223ef0c-2eb8-436c-9dfa-b8e219433783.png',
  'exec-1a6224c7-9d8a-4fbe-bbfd-c0afd0060707.png',
  'exec-a44fc2a0-94c2-4122-9561-0faf96c8b1a6.png',
  'exec-834881c4-8684-4edc-899f-4c554e3939e0.png',
  'exec-66f78318-d292-4f31-bff3-b2442826a677.png',
  'exec-48f797dd-257f-4c95-aee3-aedac1815126.png',
  'exec-d5a9328d-4245-46ff-bb13-b7794bf1be57.png',
  'exec-f0f4a53c-d8b7-4edf-ae7f-73c2b6af53ac.png',
  'exec-5d8153f9-016e-48a3-88ec-644f287befa4.png',
  'exec-25699546-1259-400e-b0c8-38bfe7d797af.png',
  'exec-9bfd8249-07fb-4f63-a13e-117c274161df.png',
  'exec-53710638-02b6-4c21-ace2-698a17247345.png',
  'exec-cb914e8c-3570-4790-a6ee-1c58a6c601d7.png',
  'exec-8d9f0564-9711-40d0-8a85-954833a08fd0.png',
  'exec-a67891cb-145f-4a75-8ded-437b399e0a57.png',
  'exec-993e90d8-9b98-4c53-9ce8-d573be3fcc09.png',
  'exec-3d658b83-5002-4aff-ae7b-7ebc6675fa6b.png',
  'exec-3da8ba5a-08c4-45ee-8a00-e465eb5c5f96.png',
  'exec-d0611566-b341-408b-9b04-0ff6cebfef5e.png',
  'exec-ffa333c1-6875-4986-8382-fdd32924e287.png',
  'exec-d4adaa18-c7d2-4535-a660-3382f56297ce.png',
  'exec-4fc5367c-67ed-4179-a37b-57606fecc6fe.png',
  'exec-89384df3-592c-4b4c-8781-5da9c1de806e.png',
  'exec-0da4ea96-191f-4a38-aa61-b2f8586b7585.png'
)

$seeds = Get-Content (Join-Path $projectRoot 'src/data/productSeeds.json') | ConvertFrom-Json
$ids = @($seeds | Where-Object category -eq 'women-western' | Select-Object -ExpandProperty id)
$outDir = Join-Path $projectRoot 'public/assets/products'
$index = 0

foreach ($sheetName in $sheets) {
  $sheetPath = Join-Path $generatedRoot $sheetName
  $source = [System.Drawing.Image]::FromFile($sheetPath)
  try {
    $halfWidth = [int]($source.Width / 2)
    $halfHeight = [int]($source.Height / 2)
    $crops = @(
      [System.Drawing.Rectangle]::new(0, 0, $halfWidth - 6, $halfHeight - 6),
      [System.Drawing.Rectangle]::new($halfWidth + 6, 0, $source.Width - $halfWidth - 6, $halfHeight - 6),
      [System.Drawing.Rectangle]::new(0, $halfHeight + 6, $halfWidth - 6, $source.Height - $halfHeight - 6),
      [System.Drawing.Rectangle]::new($halfWidth + 6, $halfHeight + 6, $source.Width - $halfWidth - 6, $source.Height - $halfHeight - 6)
    )
    foreach ($crop in $crops) {
      if ($index -ge $ids.Count) { break }
      $canvas = [System.Drawing.Bitmap]::new($crop.Width, $crop.Height)
      try {
        $graphics = [System.Drawing.Graphics]::FromImage($canvas)
        try { $graphics.DrawImage($source, [System.Drawing.Rectangle]::new(0, 0, $crop.Width, $crop.Height), $crop, [System.Drawing.GraphicsUnit]::Pixel) }
        finally { $graphics.Dispose() }
        $target = Join-Path $outDir "$($ids[$index])-1.png"
        $canvas.Save($target, [System.Drawing.Imaging.ImageFormat]::Png)
      } finally { $canvas.Dispose() }
      $index++
    }
  } finally { $source.Dispose() }
}
Write-Output "Installed $index distinct Western Women catalog images."
